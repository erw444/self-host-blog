import { useEffect, useState } from 'react';
import { newestFirst } from './posts.js';

async function fetchBlogs() {
  const response = await fetch('/blog');
  if (!response.ok) {
    throw new Error(`GET /blog failed with status ${response.status}`);
  }
  return (await response.json()).sort(newestFirst);
}

/** Loads every blog, newest first; `status` is 'loading', 'loaded' or 'failed'. */
export default function useBlogs() {
  const [result, setResult] = useState({ entries: [], status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    fetchBlogs().then(
      (entries) => {
        if (!cancelled) setResult({ entries, status: 'loaded' });
      },
      () => {
        if (!cancelled) setResult({ entries: [], status: 'failed' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return result;
}
