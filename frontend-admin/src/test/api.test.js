import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '../api.js';

// The api layer talks to the Go backend through fetch; stub fetch globally.
let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn();
  global.fetch = fetchMock;
});

afterEach(() => {
  vi.restoreAllMocks();
  delete global.fetch;
});

function jsonResponse(status, body) {
  fetchMock.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

describe('getBlogs', () => {
  it('fetches and parses the blog list', async () => {
    const blogs = [{ id: 1, title: 'First post' }];
    jsonResponse(200, blogs);

    await expect(api.getBlogs()).resolves.toEqual(blogs);
    expect(fetchMock).toHaveBeenCalledWith(
      '/blog',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('throws when the request fails', async () => {
    jsonResponse(500, {});

    await expect(api.getBlogs()).rejects.toThrow('GET /blog failed with status 500');
  });
});

describe('expired login', () => {
  it('does not follow the login redirect, and flags the error', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 0, type: 'opaqueredirect' });

    await expect(api.createBlog({})).rejects.toMatchObject({ sessionExpired: true });
    expect(fetchMock).toHaveBeenCalledWith(
      '/blog',
      expect.objectContaining({ redirect: 'manual' }),
    );
  });
});

describe('createBlog', () => {
  it('PUTs the new blog as JSON', async () => {
    jsonResponse(200, {});

    await api.createBlog({ blogTitle: 'New post', blogBody: '<p>Hi</p>' });

    expect(fetchMock).toHaveBeenCalledWith(
      '/blog',
      expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blogTitle: 'New post', blogBody: '<p>Hi</p>' }),
      }),
    );
  });
});

describe('updateBlog', () => {
  it('PUTs the updated blog to the id-specific URL', async () => {
    jsonResponse(200, {});

    await api.updateBlog(7, { blogTitle: 'Updated' });

    expect(fetchMock).toHaveBeenCalledWith(
      '/blog/7',
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ blogTitle: 'Updated' }),
      }),
    );
  });

  it('throws when the request fails', async () => {
    jsonResponse(404, {});

    await expect(api.updateBlog(7, {})).rejects.toThrow(
      'PUT /blog/7 failed with status 404',
    );
  });
});

describe('deleteBlog', () => {
  it('DELETEs the blog at the id-specific URL', async () => {
    jsonResponse(200, {});

    await api.deleteBlog(3);

    expect(fetchMock).toHaveBeenCalledWith(
      '/blog/3',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});