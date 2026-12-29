import { render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Navbar from '../components/Navbar.jsx';
import useTheme from '../useTheme.js';

/**
 * Minimal stand-in for window.matchMedia: jsdom does not implement it, and the
 * hook guards its absence with optional chaining, so tests that need it must
 * provide their own.
 */
function stubMatchMedia(prefersDark) {
  const listeners = [];
  vi.stubGlobal('matchMedia', (query) => ({
    matches: query === '(prefers-color-scheme: dark)' ? prefersDark : false,
    media: query,
    onchange: null,
    addEventListener: (_event, listener) => listeners.push(listener),
    removeEventListener: (_event, listener) => {
      const index = listeners.indexOf(listener);
      if (index !== -1) listeners.splice(index, 1);
    },
    dispatchEvent: () => false,
  }));
  return listeners;
}

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-bs-theme');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('falls back to light mode when there is no saved choice and no matchMedia', () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('light');
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'light');
  });

  it('starts dark when the system prefers dark and nothing is saved', () => {
    stubMatchMedia(true);
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('dark');
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'dark');
  });

  it('prefers the saved choice over the system preference', () => {
    localStorage.setItem('theme', 'light');
    stubMatchMedia(true);
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('light');
  });

  it('toggle switches the theme, applies it to <html>, and persists the choice', async () => {
    const user = userEvent.setup();
    stubMatchMedia(false);

    function ToggleProbe() {
      const { theme, toggle } = useTheme();
      return (
        <button type="button" onClick={toggle} data-testid="toggle">
          {theme}
        </button>
      );
    }
    render(<ToggleProbe />);

    const button = screen.getByTestId('toggle');
    expect(button).toHaveTextContent('light');

    await user.click(button);
    expect(button).toHaveTextContent('dark');
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    await user.click(button);
    expect(button).toHaveTextContent('light');
    expect(localStorage.getItem('theme')).toBe('light');
  });
});

describe('Navbar theme toggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-bs-theme');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders an accessible toggle button that flips the theme', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/welcome']}>
        <Navbar />
      </MemoryRouter>,
    );

    const button = screen.getByRole('button', { name: 'Switch to dark mode' });
    expect(button).toBeInTheDocument();

    await user.click(button);
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'dark');
    expect(
      screen.getByRole('button', { name: 'Switch to light mode' }),
    ).toBeInTheDocument();
  });

  it('shows the system preference when no choice is saved', () => {
    stubMatchMedia(true);
    render(
      <MemoryRouter initialEntries={['/welcome']}>
        <Navbar />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('button', { name: 'Switch to light mode' }),
    ).toBeInTheDocument();
  });
});