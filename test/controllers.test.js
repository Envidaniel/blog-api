import {describe, it, expect, beforeAll } from 'vitest';
import { createPost, getPosts } from '../controllers/blogController.js';
import { prisma } from '../test/mocks/prisma.js';

const mockRequest = (body = {}, user = {}) => ({ body, user });
const mockResponse = () => {
  const res = {};
  res.status = vi.fn().mockReturnThis();
  res.json = vi.fn().mockReturnThis();
  return res;
};

describe('Blog Controllers', () => {
  beforeAll(() => {
    prisma.post.findMany.mockResolvedValue([
      { id: 1, title: 'Post 1', content: 'Lorem', published: true, authorId: 1 },
    ]);
    prisma.post.create.mockResolvedValue({
      id: 2,
      title: 'New Post',
      content: 'Ipsum',
      published: true,
      authorId: 1,
    });
  });

  it('getPosts should return paginated posts', async () => {
    const req = mockRequest({ query: { page: 1, limit: 10 } });
    const res = mockResponse();
    await getPosts(req, res);
    expect(res.json).toHaveBeenCalledWith({
      data: [{ id: 1, title: 'Post 1', content: 'Lorem', published: true, authorId: 1 }],
      pagination: { page: 1, limit: 10, total: 1 },
    });
  });

  it('createPost should create a post for auth user', async () => {
    const req = mockRequest(
      { title: 'New Post', content: 'Ipsum', published: true },
      { id: 1 }
    );
    const res = mockResponse();
    await createPost(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      id: 2,
      title: 'New Post',
      content: 'Ipsum',
      published: true,
      authorId: 1,
    });
  });
});