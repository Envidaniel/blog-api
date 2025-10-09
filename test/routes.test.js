import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest'
import  { app } from '../src/app.js';
import jwt from 'jsonwebtoken';
import { prisma } from '../test/mocks/prisma.js';

const request = supertest(app);
const JWT_SECRET = process.env.JWT_SECRET || 'ton_secret_super_long_aleatoire';

describe('Blog API Routes', () => {
  beforeAll(() => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'grok',
      email: 'grok@x.ai',
      password: '$2b$10$...hashed', // Hash mocké
    });
  });

  it('POST /api/auth/login with valid creds should return token', async () => {
    const response = await request
      .post('/api/auth/login')
      .send({ username: 'grok', password: 'pass123' });
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user).toEqual({
      id: 1,
      username: 'grok',
      email: 'grok@x.ai',
    });
  });

  it('POST /api/blog with token should create post', async () => {
    const token = jwt.sign({ id: 1, username: 'grok' }, JWT_SECRET);
    prisma.post.create.mockResolvedValue({
      id: 1,
      title: 'Test Post',
      content: 'Lorem',
      published: true,
      authorId: 1,
    });

    const response = await request
      .post('/api/blog')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test Post', content: 'Lorem', published: true });
    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: 1,
      title: 'Test Post',
      content: 'Lorem',
      published: true,
      authorId: 1,
    });
  });

  it('POST /api/blog without token should fail', async () => {
    const response = await request
      .post('/api/blog')
      .send({ title: 'Test Post', content: 'Lorem' });
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Pas de token' });
  });
});