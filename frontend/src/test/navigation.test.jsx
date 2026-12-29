import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Post from '../pages/Post.jsx';
import Welcome from '../pages/Welcome.jsx';

const ENTRIES = [
  {
    id: 1,
    title: 'First post',
    body: 'Hello <b>world</b>',
    tags: ['intro'],
    series: 'Launch',
  },
  {
    id: 2,
    title: 'Second post',
    body: 'More to come',
  },
];

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json(ENTRIES)));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/post/:id" element={<Post />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Welcome page', () => {
  it('lists every blog from the API with a clickable title', async () => {
    renderAt('/welcome');

    expect(await screen.findByRole('link', { name: 'First post' })).toHaveAttribute(
      'href',
      '/post/1',
    );
    expect(screen.getByRole('link', { name: 'Second post' })).toHaveAttribute(
      'href',
      '/post/2',
    );
    expect(fetch).toHaveBeenCalledWith('/blog');
  });

  it('lists the newest post first', async () => {
    fetch.mockResolvedValueOnce(
      Response.json([
        { id: 1, title: 'Older', created_at: '2026-01-01T10:00:00Z' },
        { id: 2, title: 'Newest', created_at: '2026-03-01T10:00:00.5Z' },
        { id: 3, title: 'Middle', created_at: '2026-02-01T10:00:00Z' },
      ]),
    );
    renderAt('/welcome');

    await screen.findByRole('link', { name: 'Newest' });
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Newest',
      'Middle',
      'Older',
    ]);
  });

  it('shows a short plain-text preview, with the full body on the post page', async () => {
    const user = userEvent.setup();
    const body = `<p>Opening.</p><p>${'word '.repeat(60)}</p><p><b>The ending</b></p>`;
    fetch.mockImplementation(async () => Response.json([{ id: 1, title: 'Long post', body }]));
    renderAt('/welcome');

    const preview = await screen.findByText(/^Opening\. word/);
    expect(preview.textContent).toMatch(/word…$/);
    expect(preview.textContent.length).toBeLessThanOrEqual(201);
    expect(screen.queryByText('The ending')).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Read more/ }));
    expect(await screen.findByText('The ending')).toBeInTheDocument();
  });

  it('filters the list by tag and series', async () => {
    const user = userEvent.setup();
    renderAt('/welcome');

    await screen.findByRole('link', { name: 'First post' });
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'intro' }));
    expect(screen.getByRole('link', { name: 'First post' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Second post' })).not.toBeInTheDocument();

    // Toggling the same filter clears it.
    await user.click(screen.getByRole('button', { name: 'intro' }));
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'Launch' }));
    expect(screen.getByRole('link', { name: 'First post' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Second post' })).not.toBeInTheDocument();
  });

  it('reports when the blogs could not be loaded', async () => {
    fetch.mockResolvedValueOnce(new Response('boom', { status: 502 }));
    renderAt('/welcome');

    expect(await screen.findByText('Blogs could not be loaded.')).toBeInTheDocument();
  });
});

describe('Post page', () => {
  it('shows the full post after clicking a title on the welcome page', async () => {
    const user = userEvent.setup();
    renderAt('/welcome');

    await user.click(await screen.findByRole('link', { name: 'First post' }));

    expect(await screen.findByRole('heading', { name: /First post/i })).toBeInTheDocument();
    // The body is rich text (HTML), rendered as markup.
    expect(screen.getByText('world')).toBeInTheDocument();
    expect(screen.getByText(/Series: Launch/)).toBeInTheDocument();
    // Tags render one nested span per tag, so match the label and the tag
    // separately.
    expect(screen.getByText('Tags:')).toBeInTheDocument();
    expect(screen.getByText(/intro/)).toBeInTheDocument();
  });

  it('offers a way back when the id is unknown', async () => {
    renderAt('/post/999');

    expect(await screen.findByText(/Blog post not found/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /welcome page/i })).toHaveAttribute(
      'href',
      '/welcome',
    );
  });
});