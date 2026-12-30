async function request(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    // Once the Authelia session expires, nginx redirects to the login site.
    // Following that cross-origin only produces a misleading CORS error.
    redirect: 'manual',
  });
  if (response.type === 'opaqueredirect') {
    throw Object.assign(new Error(`${method} ${url} was redirected to the login page`), {
      sessionExpired: true,
    });
  }
  if (!response.ok) {
    throw new Error(`${method} ${url} failed with status ${response.status}`);
  }
  return response;
}

export const getBlogs = () => request('GET', '/blog').then((response) => response.json());

// The backend treats PUT /blog (no id) as "create".
export const createBlog = (blog) => request('PUT', '/blog', blog);

export const updateBlog = (id, blog) => request('PUT', `/blog/${id}`, blog);

export const deleteBlog = (id) => request('DELETE', `/blog/${id}`);
