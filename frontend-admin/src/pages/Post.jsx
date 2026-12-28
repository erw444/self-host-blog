import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getBlogs } from '../api.js';
import BlogSummary from '../components/BlogSummary.jsx';

// Shows the full blog post identified by the :id route parameter. The backend
// has no GET /blog/{id}, so the post is picked out of the full list.
export default function Post() {
  const { id } = useParams();
  const [entry, setEntry] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    getBlogs().then(
      (entries) => {
        if (cancelled) return;
        const match = (entries || []).find((entry) => String(entry.id) === id);
        setEntry(match ?? null);
        setStatus(match ? 'found' : 'missing');
      },
      () => {
        if (!cancelled) setStatus('failed');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (status === 'loading') {
    return (
      <div className="container">
        <p>Loading…</p>
      </div>
    );
  }

  if (status !== 'found') {
    return (
      <div className="container">
        <p>
          {status === 'failed' ? 'Blogs could not be loaded.' : 'Blog post not found.'}{' '}
          <Link to="/welcome">Back to the welcome page</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <BlogSummary entry={entry} />
    </div>
  );
}