import { Link } from 'react-router';

export default function BlogSummary({ entry }) {
  const hasTags = entry.tags?.length > 0;

  return (
    <div className="blog-main">
      <div className="blog-post">
        <h2 className="blog-post-title">
          <Link to={`/post/${entry.id}`}>{entry.title}</Link>
        </h2>
        {(entry.series || hasTags) && (
          <p className="blog-post-meta">
            {entry.series && <span>Series: {entry.series}</span>}{' '}
            {hasTags && <span>Tags: {entry.tags.map((tag) => <span key={tag}>{tag} </span>)}</span>}
          </p>
        )}
        {/* The body is rich text (HTML) written in the admin editor. */}
        <p dangerouslySetInnerHTML={{ __html: entry.body || '' }} />
      </div>
    </div>
  );
}
