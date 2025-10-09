import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });

describe('Database Operations', () => {
  beforeAll(async () => {
    // Clear DB test
    await prisma.post.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a user', async () => {
    const user = await prisma.user.create({
      data: {
        username: 'testuser',
        email: 'test@x.ai',
        password: 'hashed'
      }
    });
    expect(user).toHaveProperty('id');
    expect(user.username).toBe('testuser');
  });

  it('should create a post linked to user', async () => {
    const user = await prisma.user.create({
      data: { username: 'author', email: 'author@x.ai', password: 'hashed' }
    });
    const post = await prisma.post.create({
      data: {
        title: 'Test Post',
        content: 'Lorem ipsum',
        published: true,
        authorId: user.id
      }
    });
    expect(post).toHaveProperty('id');
    expect(post.authorId).toBe(user.id);
  });

  it('should fetch posts with author', async () => {
    const posts = await prisma.post.findMany({ include: { author: true } });
    expect(posts).toBeInstanceOf(Array);
    expect(posts[0].author).toHaveProperty('username');
  });
});