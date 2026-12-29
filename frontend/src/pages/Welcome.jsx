import BlogEntryList from '../components/BlogEntryList.jsx';
import useBlogs from '../useBlogs.js';

export default function Welcome() {
  const { entries, status } = useBlogs();

  return (
    <main className="container page pb-4">
      <header className="hero">
        <img src="img/Tentomon.gif" alt="Tentomon" />
        <div>
          <h1>Welcome</h1>
          <p>Notes on what I&apos;m building and learning.</p>
        </div>
      </header>
      {status === 'loading' && <p className="status-note">Loading…</p>}
      {status === 'failed' && <p className="status-note">Blogs could not be loaded.</p>}
      {status === 'loaded' && entries.length === 0 && <p className="status-note">No posts yet.</p>}
      <BlogEntryList entries={entries} />
    </main>
  );
}
