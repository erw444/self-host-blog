import { Link } from 'react-router';

export default function BlogSummary({ entry, onDelete }) {
  const hasTags = entry.tags?.length > 0;

  return (
    <div className="blog-main">
      <div className="blog-post">
        <h2 className="blog-post-title">
          <Link to={`/post/${entry.id}`}>{entry.title}</Link>{' '}
          <Link
            className="btn btn-sm btn-outline-secondary blog-edit-btn"
            to={`/newEntry/edit/${entry.id}`}
            title="Edit this blog"
          >
            Edit
          </Link>{' '}
          {onDelete && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger blog-delete-btn"
              onClick={() => onDelete(entry.id)}
              title="Delete this blog"
            >
              Delete
            </button>
          )}
        </h2>
        {(entry.series || hasTags) && (
          <p className="blog-post-meta">
            {entry.series && <span>Series: {entry.series}</span>}{' '}
            {hasTags && <span>Tags: {entry.tags.map((tag) => <span key={tag}>{tag} </span>)}</span>}
          </p>
        )}
        {/* The body is rich text (HTML) from the editor. */}
        <p dangerouslySetInnerHTML={{ __html: entry.body || '' }} />
      </div>
    </div>
  );
}
