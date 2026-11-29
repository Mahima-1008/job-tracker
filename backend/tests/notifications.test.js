import http from 'node:http';
import { io as ioClient } from 'socket.io-client';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { initSocketServer } from '../src/config/socket.js';
import { processDueReminders } from '../src/services/reminderScheduler.service.js';

describe('Real-Time Notifications & Socket.IO', () => {
  it('rejects unauthenticated sockets and isolates user rooms', async () => {
    const server = http.createServer(app);
    const io = initSocketServer(server);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    const wsUrl = `http://localhost:${port}`;

    try {
      // 1. Unauthenticated socket rejected
      const unauthErr = await new Promise((resolve) => {
        const s = ioClient(wsUrl, { transports: ['websocket'] });
        s.on('connect_error', (err) => {
          s.close();
          resolve(err.message);
        });
      });
      expect(unauthErr).toMatch(/authentication required/i);

      // 2. Register User A and User B
      const agentA = request.agent(app);
      const regA = await agentA.post('/api/auth/register').send({
        name: 'User A',
        email: 'sock_a@example.com',
        password: 'Password123',
      });
      const cookieA = regA.headers['set-cookie'][0].split(';')[0];

      const agentB = request.agent(app);
      const regB = await agentB.post('/api/auth/register').send({
        name: 'User B',
        email: 'sock_b@example.com',
        password: 'Password123',
      });
      const cookieB = regB.headers['set-cookie'][0].split(';')[0];

      const socketA = ioClient(wsUrl, {
        transports: ['websocket'],
        extraHeaders: { Cookie: cookieA },
      });
      const socketB = ioClient(wsUrl, {
        transports: ['websocket'],
        extraHeaders: { Cookie: cookieB },
      });

      await Promise.all([
        new Promise((res) => socketA.on('connect', res)),
        new Promise((res) => socketB.on('connect', res)),
      ]);

      const receivedA = [];
      const receivedB = [];
      socketA.on('notification:new', (p) => receivedA.push(p.notification));
      socketB.on('notification:new', (p) => receivedB.push(p.notification));

      // Create application + update status -> emits status_changed to User A only
      const appRes = await agentA.post('/api/applications').send({
        companyName: 'Stripe',
        jobTitle: 'Backend Engineer',
        status: 'Applied',
      });
      const appId = appRes.body.data.application._id;

      await agentA.put(`/api/applications/${appId}`).send({ status: 'Interview' });

      // Create interview -> emits interview_created to User A only
      await agentA.post('/api/interviews').send({
        applicationId: appId,
        interviewTitle: 'System Design',
        interviewType: 'Technical',
        interviewDate: '2026-12-10',
        startTime: '10:00',
        endTime: '11:00',
      });

      // Create overdue reminder -> processDueReminders emits reminder_due to User A only
      await agentA.post('/api/reminders').send({
        title: 'Follow up Stripe',
        reminderDate: '2020-01-01',
        reminderTime: '09:00',
        timezone: 'UTC',
      });
      await processDueReminders();

      await new Promise((r) => setTimeout(r, 200));

      expect(receivedA.map((n) => n.type)).toEqual([
        'status_changed',
        'interview_created',
        'reminder_due',
      ]);
      expect(receivedB).toHaveLength(0);

      // REST notification APIs + ownership check
      const listA = await agentA.get('/api/notifications');
      expect(listA.status).toBe(200);
      expect(listA.body.data.unreadCount).toBe(3);

      const firstId = listA.body.data.notifications[0]._id;
      expect((await agentB.patch(`/api/notifications/${firstId}/read`)).status).toBe(404);
      expect((await agentA.patch(`/api/notifications/${firstId}/read`)).status).toBe(200);
      expect((await agentA.patch('/api/notifications/read-all')).status).toBe(200);
      expect((await agentA.get('/api/notifications')).body.data.unreadCount).toBe(0);
      expect((await agentA.delete(`/api/notifications/${firstId}`)).status).toBe(200);

      socketA.close();
      socketB.close();
    } finally {
      io.close();
      server.close();
    }
  });
});
