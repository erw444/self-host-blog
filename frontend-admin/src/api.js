async function request(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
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
