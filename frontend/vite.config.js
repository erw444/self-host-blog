import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Relative asset URLs, so the site also works when served under a path prefix.
  base: './',
  server: {
    // `npm run dev` reads posts through the running frontend container by
    // default, because the backend itself is not published on the host.
    proxy: { '/blog': process.env.BACKEND_URL || 'http://localhost:8080' },
  },
});
