import { Link, useParams } from 'react-router';
import BlogSummary from '../components/BlogSummary.jsx';
import useBlogs from '../useBlogs.js';

// Shows the full blog post identified by the :id route parameter. The backend
// has no GET /blog/{id}, so the post is picked out of the full list.
export default function Post() {
  const { id } = useParams();
  const { entries, status } = useBlogs();
  const entry = entries.find((entry) => String(entry.id) === id);

  if (status === 'loading') {
    return (
      <main className="container page">
        <p className="status-note">Loading…</p>
      </main>
    );
  }

  if (!entry) {
    return (
      <main className="container page">
        <p className="status-note">
          {status === 'failed' ? 'Blogs could not be loaded.' : 'Blog post not found.'}{' '}
          <Link to="/welcome">Back to the welcome page</Link>.
        </p>
      </main>
    );
  }

  return (
    <main className="container page py-4">
      <Link className="back-link" to="/welcome">← All posts</Link>
      <BlogSummary entry={entry} />
    </main>
  );
}