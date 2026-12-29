import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../App.jsx';
import * as api from '../api.js';

vi.mock('../api.js', () => ({
  getBlogs: vi.fn(),
  createBlog: vi.fn(),
  updateBlog: vi.fn(),
  deleteBlog: vi.fn(),
}));

const ENTRIES = [
  { id: 1, title: 'First post', body: '<p>Hello <b>world</b></p>', tags: ['intro'], series: 'Launch' },
  { id: 2, title: 'Second post', body: '<p>More to come</p>', tags: ['deep-dive'], series: '' },
];

beforeEach(() => {
  vi.clearAllMocks();
  api.getBlogs.mockResolvedValue(ENTRIES);
});

afterEach(() => {
  // HashRouter keeps the hash between tests; reset it so each starts clean.
  window.location.hash = '';
});

describe('Welcome page', () => {
  it('lists the blogs fetched from the API, with clickable titles', async () => {
    render(<App />);

    expect(await screen.findByRole('link', { name: 'First post' })).toHaveAttribute(
      'href',
      '#/post/1',
    );
    expect(screen.getByRole('link', { name: 'Second post' })).toHaveAttribute(
      'href',
      '#/post/2',
    );
    // Each post also keeps its Edit button.
    expect(screen.getAllByRole('link', { name: 'Edit' })).toHaveLength(2);
  });

  it('navigates to the full post when a title is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('link', { name: 'First post' }));

    expect(await screen.findByRole('heading', { name: /First post/i })).toBeInTheDocument();
    expect(screen.getByText('world')).toBeInTheDocument();
    // The read-only post page must not offer Delete.
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('filters the list by tag and series', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('link', { name: 'First post' });
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'intro' }));
    expect(screen.getByRole('link', { name: 'First post' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Second post' })).not.toBeInTheDocument();

    // Toggling the same filter clears it.
    await user.click(screen.getByRole('button', { name: 'intro' }));
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
  });

  it('reports when the list could not be loaded', async () => {
    api.getBlogs.mockRejectedValueOnce(new Error('boom'));
    render(<App />);

    expect(await screen.findByText('Blogs could not be loaded.')).toBeInTheDocument();
  });

  it('deletes a blog after confirming, and warns when the API fails', async () => {
    const user = userEvent.setup();
    api.deleteBlog.mockResolvedValueOnce({ ok: true });
    render(<App />);

    await screen.findByRole('link', { name: 'First post' });
    // Posts are listed newest first, so the first Delete belongs to the second post.
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    // The confirmation dialog appears; confirm the delete.
    const dialog = document.querySelector('dialog');
    expect(dialog).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(api.deleteBlog).toHaveBeenCalledWith(2);
    });
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Second post' })).not.toBeInTheDocument();
    });

    // A failed delete shows an alert dialog instead.
    api.deleteBlog.mockRejectedValueOnce(new Error('boom'));
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    const confirmDialog = await screen.findByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: 'Delete' }));
    const alertDialog = await screen.findByText('Blog could not be deleted.');
    expect(alertDialog.closest('dialog')).toBeInTheDocument();
  });
});

describe('Post page', () => {
  it('shows the full post for a known id', async () => {
    window.location.hash = '#/post/2';
    render(<App />);

    expect(await screen.findByRole('heading', { name: /Second post/i })).toBeInTheDocument();
    expect(screen.getByText('More to come')).toBeInTheDocument();
  });

  it('offers a way back when the id is unknown', async () => {
    window.location.hash = '#/post/999';
    render(<App />);

    expect(await screen.findByText(/Blog post not found/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /welcome page/i })).toHaveAttribute(
      'href',
      '#/welcome',
    );
  });

  it('reports when the blogs could not be loaded', async () => {
    api.getBlogs.mockRejectedValueOnce(new Error('boom'));
    window.location.hash = '#/post/1';
    render(<App />);

    expect(await screen.findByText(/Blogs could not be loaded/)).toBeInTheDocument();
  });
});