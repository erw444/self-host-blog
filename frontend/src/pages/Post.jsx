import { Link, useParams } from 'react-router';
import BlogSummary from '../components/BlogSummary.jsx';
import { blogEntries } from '../entries.js';

// Shows the full blog post identified by the :id route parameter.
export default function Post() {
  const { id } = useParams();
  const entry = blogEntries.find((entry) => String(entry.id) === id);

  if (!entry) {
    return (
      <div className="container">
        <p>
          Blog post not found. <Link to="/welcome">Back to the welcome page</Link>.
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