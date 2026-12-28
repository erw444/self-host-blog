import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Tentomon from '../components/Tentomon.jsx';

describe('Tentomon', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders him and places him inside the viewport', () => {
    render(<Tentomon />);

    const tentomon = document.getElementById('tentomon');
    expect(tentomon).toBeInTheDocument();
    expect(tentomon.querySelector('img')).toHaveAttribute('alt', 'Tentomon!');

    // The roam loop positions him with inline px offsets on mount.
    expect(tentomon.style.left).toMatch(/^\d+px$/);
    expect(tentomon.style.top).toMatch(/^\d+px$/);

    const left = parseInt(tentomon.style.left, 10);
    const top = parseInt(tentomon.style.top, 10);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left).toBeLessThanOrEqual(window.innerWidth);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top).toBeLessThanOrEqual(window.innerHeight);
  });

  it('stops the roam loop and removes the resize listener on unmount', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(<Tentomon />);
    expect(addSpy).toHaveBeenCalledWith('resize', expect.any(Function));

    unmount();
    expect(cancelSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});