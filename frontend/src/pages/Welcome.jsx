import BlogEntryList from '../components/BlogEntryList.jsx';

// The public site does not list real posts yet. When it should, load them from
// GET /blog, which server.go already forwards to the backend.
const blogEntries = [
  {
    title: 'Website Under Construction',
    body: 'Will be posting updates here as I make progress on the website. Stay tuned!',
  },
];

export default function Welcome() {
  return (
    <div className="container">
      <BlogEntryList entries={blogEntries} />
    </div>
  );
}
