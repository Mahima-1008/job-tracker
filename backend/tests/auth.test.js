import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';

describe('Auth API (/api/auth)', () => {
  const validUser = {
    name: 'Alice Tester',
    email: 'alice@example.com',
    password: 'Password123',
  };

  it('registers a new user, sets an HTTP-only cookie, and omits password', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('alice@example.com');
    expect(res.body.data.user.password).toBeUndefined();

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies[0]).toContain('jobtrack_token=');
    expect(cookies[0]).toContain('HttpOnly');
  });

  it('prevents duplicate email registration (case-insensitive)', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const dup = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: '  ALICE@EXAMPLE.COM  ' });

    expect(dup.status).toBe(409);
    expect(dup.body.success).toBe(false);
  });

  it('logs in with valid credentials and rejects invalid credentials', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'WrongPassword!' });

    expect(badLogin.status).toBe(401);
    expect(badLogin.body.success).toBe(false);

    const goodLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password });

    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.data.user.email).toBe(validUser.email);
    expect(goodLogin.headers['set-cookie'][0]).toContain('jobtrack_token=');
  });

  it('protects /api/auth/me and clears session on logout', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(validUser);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(validUser.email);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterLogout = await agent.get('/api/auth/me');
    expect(afterLogout.status).toBe(401);
  });
});
