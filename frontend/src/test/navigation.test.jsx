import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import Post from '../pages/Post.jsx';
import Welcome from '../pages/Welcome.jsx';

// The public site's entry list is the single source of truth for both the
// welcome page and the post page; stub it so the tests control the data.
vi.mock('../entries.js', () => ({
  blogEntries: [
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
  ],
}));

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
  it('lists every blog entry with a clickable title', () => {
    renderAt('/welcome');

    expect(screen.getByRole('link', { name: 'First post' })).toHaveAttribute(
      'href',
      '/post/1',
    );
    expect(screen.getByRole('link', { name: 'Second post' })).toHaveAttribute(
      'href',
      '/post/2',
    );
  });
});

describe('Post page', () => {
  it('shows the full post after clicking a title on the welcome page', async () => {
    const user = userEvent.setup();
    renderAt('/welcome');

    await user.click(screen.getByRole('link', { name: 'First post' }));

    expect(screen.getByRole('heading', { name: /First post/i })).toBeInTheDocument();
    // The body is rich text (HTML), rendered as markup.
    expect(screen.getByText('world')).toBeInTheDocument();
    expect(screen.getByText(/Series: Launch/)).toBeInTheDocument();
    // Tags render one nested span per tag, so match the label and the tag
    // separately.
    expect(screen.getByText('Tags:')).toBeInTheDocument();
    expect(screen.getByText(/intro/)).toBeInTheDocument();
  });

  it('offers a way back when the id is unknown', () => {
    renderAt('/post/999');

    expect(screen.getByText(/Blog post not found/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /welcome page/i })).toHaveAttribute(
      'href',
      '/welcome',
    );
  });
});