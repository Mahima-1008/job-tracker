import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';

async function createAuthenticatedAgent(email, name = 'Test User') {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send({
    name,
    email,
    password: 'Password123',
  });
  return agent;
}

describe('Applications API (/api/applications)', () => {
  it('blocks unauthenticated access', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('creates, updates, and deletes an application with validation', async () => {
    const agent = await createAuthenticatedAgent('app_owner@example.com');

    const invalid = await agent.post('/api/applications').send({
      companyName: 'Google',
      jobTitle: 'SWE',
      status: 'NotARealStatus',
    });
    expect(invalid.status).toBe(400);

    const created = await agent.post('/api/applications').send({
      companyName: 'Google',
      jobTitle: 'Software Engineer',
      status: 'Applied',
      employmentType: 'Full-time',
    });
    expect(created.status).toBe(201);
    const appId = created.body.data.application._id;

    const updated = await agent.put(`/api/applications/${appId}`).send({
      status: 'Interview',
      notes: 'Passed coding screen',
    });
    expect(updated.status).toBe(200);
    expect(updated.body.data.application.status).toBe('Interview');

    const deleted = await agent.delete(`/api/applications/${appId}`);
    expect(deleted.status).toBe(200);

    const afterDelete = await agent.get(`/api/applications/${appId}`);
    expect(afterDelete.status).toBe(404);
  });

  it('enforces strict application ownership across users', async () => {
    const owner = await createAuthenticatedAgent('owner@example.com');
    const intruder = await createAuthenticatedAgent('intruder@example.com');

    const created = await owner.post('/api/applications').send({
      companyName: 'Stripe',
      jobTitle: 'Frontend Engineer',
    });
    const appId = created.body.data.application._id;

    expect((await intruder.get(`/api/applications/${appId}`)).status).toBe(404);
    expect(
      (await intruder.put(`/api/applications/${appId}`).send({ status: 'Offer' })).status
    ).toBe(404);
    expect((await intruder.delete(`/api/applications/${appId}`)).status).toBe(404);
  });

  it('supports search, status filtering, and pagination', async () => {
    const agent = await createAuthenticatedAgent('searcher@example.com');

    await agent.post('/api/applications').send({
      companyName: 'Google',
      jobTitle: 'SWE Intern',
      status: 'Interview',
    });
    await agent.post('/api/applications').send({
      companyName: 'Vercel',
      jobTitle: 'DX Engineer',
      status: 'Offer',
    });
    await agent.post('/api/applications').send({
      companyName: 'Linear',
      jobTitle: 'Product Engineer',
      status: 'Applied',
    });

    const filtered = await agent.get('/api/applications?search=Google&status=Interview');
    expect(filtered.status).toBe(200);
    expect(filtered.body.data.applications).toHaveLength(1);
    expect(filtered.body.data.applications[0].companyName).toBe('Google');

    const paged = await agent.get('/api/applications?page=1&limit=2');
    expect(paged.status).toBe(200);
    expect(paged.body.data.applications).toHaveLength(2);
    expect(paged.body.data.pagination.total).toBe(3);
    expect(paged.body.data.pagination.totalPages).toBe(2);
  });
});
