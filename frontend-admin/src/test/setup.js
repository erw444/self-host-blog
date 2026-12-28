import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmount whatever each test rendered, so tests stay isolated.
afterEach(() => {
  cleanup();
});

// jsdom has no <dialog> support, but DialogProvider calls showModal()/close().
if (typeof HTMLDialogElement !== 'undefined') {
  const proto = HTMLDialogElement.prototype;
  if (typeof proto.showModal !== 'function') {
    proto.showModal = function () {
      this.setAttribute('open', '');
    };
    proto.close = function () {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}

// Tentomon drifts around on requestAnimationFrame; jsdom only provides it
// with the pretendToBeVisual option, which may be off here.
if (typeof window.requestAnimationFrame !== 'function') {
  window.requestAnimationFrame = (callback) =>
    setTimeout(() => callback(Date.now()), 16);
  window.cancelAnimationFrame = (handle) => clearTimeout(handle);
}