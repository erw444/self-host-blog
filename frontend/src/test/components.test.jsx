import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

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

    expect(screen.getByRole('link', { name: 'Navbar' })).toHaveAttribute(
      'href',
      '/welcome',
    );
    expect(screen.getAllByRole('link', { name: 'Welcome' })).toHaveLength(1);
  });
});

describe('App routing', () => {
  it('redirects an unknown route to the welcome page', () => {
    window.location.hash = '#/somewhere/unknown';
    render(<App />);

    expect(window.location.hash).toBe('#/welcome');
  });

  it('renders the welcome page for the #/welcome hash route', () => {
    window.location.hash = '#/welcome';
    render(<App />);

    // The navbar is always rendered; the entry list is currently empty, so
    // there is nothing else to assert beyond the app not crashing.
    expect(screen.getByRole('link', { name: 'Navbar' })).toBeInTheDocument();
  });
});