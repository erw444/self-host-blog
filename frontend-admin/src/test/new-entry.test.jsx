import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as api from '../api.js';
import { DialogProvider } from '../components/DialogProvider.jsx';
import NewEntry from '../pages/NewEntry.jsx';

vi.mock('../api.js', () => ({
  getBlogs: vi.fn(),
  createBlog: vi.fn(),
  updateBlog: vi.fn(),
  deleteBlog: vi.fn(),
}));

const ENTRIES = [
  {
    id: 1,
    title: 'First post',
    body: '<p>Hello <b>world</b></p>',
    tags: ['intro'],
    series: 'Launch',
  },
  { id: 2, title: 'Second post', body: '<p>More</p>', tags: [], series: '' },
];

function renderNewEntry(editId, initialPath = '/new') {
  return render(
    <DialogProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/new" element={<NewEntry editId={editId} />} />
          <Route path="/welcome" element={<div>WELCOME PAGE</div>} />
        </Routes>
      </MemoryRouter>
    </DialogProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.getBlogs.mockResolvedValue(ENTRIES);
});

describe('NewEntry (create)', () => {
  it('posts a new blog, shows a confirmation, and resets the form', async () => {
    const user = userEvent.setup();
    api.createBlog.mockResolvedValue({ ok: true });
    renderNewEntry();

    await screen.findByPlaceholderText('Add a new tag...');

    await user.type(screen.getByLabelText(/Title:/i), '  My new post  ');
    await user.type(screen.getByLabelText(/Series:/i), '  Launch  ');
    // Add a fresh tag through the TagPicker.
    await user.type(screen.getByPlaceholderText('Add a new tag...'), 'fresh');
    await user.keyboard('{Enter}');

    await user.click(screen.getByRole('button', { name: 'Add Blog' }));

    await waitFor(() => {
      expect(api.createBlog).toHaveBeenCalledWith({
        blogTitle: 'My new post',
        blogSeries: 'Launch',
        blogBody: undefined,
        blogTags: ['fresh'],
      });
    });

    // Confirmation dialog, and the form is cleared for the next post.
    expect(await screen.findByText('Blog has been posted.')).toBeInTheDocument();
    expect(screen.getByLabelText(/Title:/i)).toHaveValue('');
    expect(screen.getByPlaceholderText('Add a new tag...')).toHaveValue('');
  });

  it('reports when the blog could not be posted', async () => {
    const user = userEvent.setup();
    api.createBlog.mockRejectedValue(new Error('boom'));
    renderNewEntry();

    await screen.findByPlaceholderText('Add a new tag...');
    await user.type(screen.getByLabelText(/Title:/i), 'Doomed post');
    await user.click(screen.getByRole('button', { name: 'Add Blog' }));

    expect(await screen.findByText('Blog was not posted.')).toBeInTheDocument();
  });

  it('asks to log in again, keeping the draft, when the login has expired', async () => {
    const user = userEvent.setup();
    api.createBlog.mockRejectedValue(Object.assign(new Error('redirected'), { sessionExpired: true }));
    renderNewEntry();

    await screen.findByPlaceholderText('Add a new tag...');
    await user.type(screen.getByLabelText(/Title:/i), 'Slow post');
    await user.click(screen.getByRole('button', { name: 'Add Blog' }));

    const link = await screen.findByRole('link', { name: 'Log in again' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.getByLabelText(/Title:/i)).toHaveValue('Slow post');
  });

  it('reports when existing blogs could not be loaded', async () => {
    api.getBlogs.mockRejectedValue(new Error('boom'));
    renderNewEntry();

    expect(await screen.findByText('Existing blogs could not be loaded.')).toBeInTheDocument();
  });
});

describe('NewEntry (edit)', () => {
  it('prefills the form from the stored entry and updates it', async () => {
    const user = userEvent.setup();
    api.updateBlog.mockResolvedValue({ ok: true });
    renderNewEntry(1);

    // The form is prefilled from the fetched entry.
    expect(await screen.findByLabelText(/Title:/i)).toHaveValue('First post');
    expect(screen.getByLabelText(/Series:/i)).toHaveValue('Launch');
    expect(document.querySelector('.tag-badge')).toHaveTextContent('intro');

    await user.clear(screen.getByLabelText(/Title:/i));
    await user.type(screen.getByLabelText(/Title:/i), 'Renamed post');
    await user.click(screen.getByRole('button', { name: 'Update Blog' }));

    await waitFor(() => {
      expect(api.updateBlog).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          blogTitle: 'Renamed post',
          blogSeries: 'Launch',
          blogBody: '<p>Hello <strong>world</strong></p>',
        }),
      );
    });

    // After an update the admin lands back on the welcome page.
    expect(await screen.findByText('WELCOME PAGE')).toBeInTheDocument();
    expect(screen.getByText('Blog has been updated.')).toBeInTheDocument();
  });

  it('loads a plain-text post as one paragraph per line', async () => {
    const user = userEvent.setup();
    api.updateBlog.mockResolvedValue({ ok: true });
    api.getBlogs.mockResolvedValue([{ id: 4, title: 'Plain post', body: 'first\n\nx < y' }]);
    renderNewEntry(4);

    await screen.findByDisplayValue('Plain post');
    await user.click(screen.getByRole('button', { name: 'Update Blog' }));

    await waitFor(() => expect(api.updateBlog).toHaveBeenCalled());
    expect(api.updateBlog.mock.calls[0][1].blogBody).toBe('<p>first</p><p><br></p><p>x &lt; y</p>');
  });

  it('keeps blank lines and embedded images of a saved post', async () => {
    const user = userEvent.setup();
    api.updateBlog.mockResolvedValue({ ok: true });
    const image = '<img src="data:image/png;base64,iVBORw0KGgo=">';
    api.getBlogs.mockResolvedValue([
      { id: 3, title: 'Old post', body: `<p>One</p><p><br></p><p>${image}</p><p><br></p>` },
    ]);
    renderNewEntry(3);

    await screen.findByDisplayValue('Old post');
    await user.click(screen.getByRole('button', { name: 'Update Blog' }));

    await waitFor(() => expect(api.updateBlog).toHaveBeenCalled());
    // The trailing blank line is dropped.
    expect(api.updateBlog.mock.calls[0][1].blogBody).toBe(`<p>One</p><p><br></p><p>${image}</p>`);
  });

  it('sends the user home when the edited entry does not exist', async () => {
    renderNewEntry(999);

    expect(await screen.findByText('Blog was not found.')).toBeInTheDocument();
    expect(await screen.findByText('WELCOME PAGE')).toBeInTheDocument();
  });
});