import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Relative asset URLs, so the site also works when served under a path prefix.
  base: './',
  build: {
    // Readable output unless MINIFY=1 (see the Dockerfile).
    minify: process.env.MINIFY === '1',
  },
  server: {
    // `npm run dev` sends API calls to the running frontend-admin container by
    // default, because the backend itself is not published on the host.
    proxy: { '/blog': process.env.BACKEND_URL || 'http://localhost:8081' },
  },
});
