import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';

async function createAgent(email) {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send({
    name: 'Feature Tester',
    email,
    password: 'Password123',
  });
  return agent;
}

const VALID_PDF_BUFFER = Buffer.from(
  '%PDF-1.4\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF',
  'utf8'
);

describe('Interviews, Reminders, Resumes & Analytics APIs', () => {
  it('creates interviews with date/time validation and populated application', async () => {
    const unauth = await request(app).post('/api/interviews').send({});
    expect(unauth.status).toBe(401);

    const agent = await createAgent('iv_user@example.com');
    const appRes = await agent.post('/api/applications').send({
      companyName: 'Figma',
      jobTitle: 'Design Engineer',
      status: 'Interview',
    });
    const applicationId = appRes.body.data.application._id;

    const badTime = await agent.post('/api/interviews').send({
      applicationId,
      interviewTitle: 'Technical Round',
      interviewType: 'Technical',
      interviewDate: '2026-12-05',
      startTime: '15:00',
      endTime: '14:00',
    });
    expect(badTime.status).toBe(400);

    const ok = await agent.post('/api/interviews').send({
      applicationId,
      interviewTitle: 'Technical Round',
      interviewType: 'Technical',
      interviewDate: '2026-12-05',
      startTime: '14:00',
      endTime: '15:00',
    });
    expect(ok.status).toBe(201);
    expect(ok.body.data.interview.applicationId.companyName).toBe('Figma');
  });

  it('creates reminders with timezone support and validates input', async () => {
    const unauth = await request(app).post('/api/reminders').send({});
    expect(unauth.status).toBe(401);

    const agent = await createAgent('rem_user@example.com');

    const bad = await agent.post('/api/reminders').send({
      title: 'Follow up',
      reminderDate: '2026-12-05',
      reminderTime: '99:99',
    });
    expect(bad.status).toBe(400);

    const created = await agent.post('/api/reminders').send({
      title: 'Follow up with recruiter',
      reminderDate: '2026-12-05',
      reminderTime: '09:30',
      timezone: 'Asia/Kolkata',
    });
    expect(created.status).toBe(201);
    expect(created.body.data.reminder.timezone).toBe('Asia/Kolkata');
    expect(created.body.data.reminder.dueAt).toBeDefined();
  });

  it('validates PDF resume uploads and rejects invalid files', async () => {
    const agent = await createAgent('res_user@example.com');

    const nonPdf = await agent
      .post('/api/resumes')
      .attach('file', Buffer.from('not a pdf'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(nonPdf.status).toBe(400);

    const fakePdfHeader = await agent
      .post('/api/resumes')
      .attach('file', Buffer.from('fake content'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });
    expect(fakePdfHeader.status).toBe(400);

    const validUpload = await agent
      .post('/api/resumes')
      .field('resumeName', 'Backend Resume')
      .attach('file', VALID_PDF_BUFFER, {
        filename: 'backend.pdf',
        contentType: 'application/pdf',
      });
    expect(validUpload.status).toBe(201);
    expect(validUpload.body.data.resume.resumeName).toBe('Backend Resume');
  });

  it('calculates analytics overview accurately for authenticated user only', async () => {
    const unauth = await request(app).get('/api/analytics/overview');
    expect(unauth.status).toBe(401);

    const agentA = await createAgent('an_a@example.com');
    const agentB = await createAgent('an_b@example.com');

    await agentA.post('/api/applications').send({
      companyName: 'Google',
      jobTitle: 'SWE',
      status: 'Offer',
      employmentType: 'Full-time',
      applicationDate: '2026-11-10',
    });
    await agentA.post('/api/applications').send({
      companyName: 'Meta',
      jobTitle: 'SWE',
      status: 'Applied',
      employmentType: 'Full-time',
      applicationDate: '2026-10-05',
    });

    const fullRes = await agentA.get('/api/analytics/overview');
    expect(fullRes.status).toBe(200);
    expect(fullRes.body.data.summary.totalApplications).toBe(2);
    expect(fullRes.body.data.summary.offersReceived).toBe(1);
    expect(fullRes.body.data.summary.offerConversionRate).toBe(50);

    const novOnly = await agentA.get('/api/analytics/overview?from=2026-11-01&to=2026-11-30');
    expect(novOnly.status).toBe(200);
    expect(novOnly.body.data.summary.totalApplications).toBe(1);

    const userBRes = await agentB.get('/api/analytics/overview');
    expect(userBRes.status).toBe(200);
    expect(userBRes.body.data.summary.totalApplications).toBe(0);
  });
});
