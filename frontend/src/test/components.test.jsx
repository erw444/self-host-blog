import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../App.jsx';
import BlogSummary from '../components/BlogSummary.jsx';
import Navbar from '../components/Navbar.jsx';

describe('BlogSummary', () => {
  it('links the title to the post page and shows series and tags', () => {
    render(
      <MemoryRouter initialEntries={['/welcome']}>
        <BlogSummary
          entry={{
            id: 7,
            title: 'Tagged post',
            body: '<p>Rich <b>body</b></p>',
            tags: ['go', 'web'],
            series: 'Backend',
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Tagged post' })).toHaveAttribute(
      'href',
      '/post/7',
    );
    // The meta line is one <p> with nested spans; the series text lives in
    // the same span as its label, so match loosely.
    expect(screen.getByText(/Series:\s*Backend/)).toBeInTheDocument();
    expect(screen.getByText(/Tags:/)).toBeInTheDocument();
    expect(screen.getByText('go')).toBeInTheDocument();
    expect(screen.getByText('web')).toBeInTheDocument();
    // The body is rich text (HTML), rendered as markup.
    expect(screen.getByText('body')).toBeInTheDocument();
  });

  it('shows when the post was created', () => {
    render(
      <MemoryRouter>
        <BlogSummary entry={{ id: 1, title: 'Dated post', created_at: '2026-06-15T12:00:00Z' }} />
      </MemoryRouter>,
    );

    const time = document.querySelector('time');
    expect(time).toHaveAttribute('datetime', '2026-06-15T12:00:00Z');
    expect(time).toHaveTextContent('2026');
  });

  it('omits the meta line when there is no series and no tags', () => {
    render(
      <MemoryRouter initialEntries={['/welcome']}>
        <BlogSummary entry={{ id: 1, title: 'Plain post', body: '', tags: [], series: '' }} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Plain post' })).toBeInTheDocument();
    expect(screen.queryByText(/Series:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Tags:/)).not.toBeInTheDocument();
  });
});

describe('Navbar', () => {
  it('expands and collapses the menu with the toggler', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/welcome']}>
        <Navbar />
      </MemoryRouter>,
    );

    const toggler = screen.getByRole('button', { name: 'Toggle navigation' });
    expect(toggler).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('.navbar-collapse')).not.toHaveClass('show');

    await user.click(toggler);
    expect(toggler).toHaveAttribute('aria-expanded', 'true');
    expect(document.querySelector('.navbar-collapse')).toHaveClass('show');

    await user.click(toggler);
    expect(toggler).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('.navbar-collapse')).not.toHaveClass('show');
  });

  it('links the brand and the welcome item to /welcome', () => {
    render(
      <MemoryRouter initialEntries={['/welcome']}>
        <Navbar />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: "Ethan's Blog" })).toHaveAttribute(
      'href',
      '/welcome',
    );
    expect(screen.getAllByRole('link', { name: 'Welcome' })).toHaveLength(1);
  });
});

describe('App routing', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json([])));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects an unknown route to the welcome page', () => {
    window.location.hash = '#/somewhere/unknown';
    render(<App />);

    expect(window.location.hash).toBe('#/welcome');
  });

  it('renders the welcome page for the #/welcome hash route', async () => {
    window.location.hash = '#/welcome';
    render(<App />);

    expect(screen.getByRole('link', { name: "Ethan's Blog" })).toBeInTheDocument();
    await waitForElementToBeRemoved(() => screen.queryByText('Loading…'));
    expect(screen.getByText('No posts yet.')).toBeInTheDocument();
  });
});