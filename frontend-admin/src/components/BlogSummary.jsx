import { Link } from 'react-router';
import { excerpt } from '../posts.js';

export default function BlogSummary({ entry, onDelete, preview = false }) {
  const hasTags = entry.tags?.length > 0;

  return (
    <article className="blog-post">
      <h2 className="blog-post-title">
        <Link to={`/post/${entry.id}`}>{entry.title}</Link>
      </h2>
      {(entry.created_at || entry.series || hasTags) && (
        <p className="blog-post-meta">
          {entry.created_at && (
            <time dateTime={entry.created_at}>
              {new Date(entry.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
            </time>
          )}
          {entry.series && <span className="blog-post-series">Series: {entry.series}</span>}
          {hasTags && (
            <span className="blog-post-tags">
              <span className="visually-hidden">Tags:</span>
              {entry.tags.map((tag) => <span className="blog-post-tag" key={tag}>{tag}</span>)}
            </span>
          )}
        </p>
      )}
      {preview ? (
        <>
          <p className="blog-post-excerpt">{excerpt(entry.body)}</p>
          <Link className="read-more" to={`/post/${entry.id}`}>
            Read more<span className="visually-hidden">: {entry.title}</span> →
          </Link>
        </>
      ) : (
        // The body is rich text (HTML) from the editor.
        <div className="blog-post-body" dangerouslySetInnerHTML={{ __html: entry.body || '' }} />
      )}
      <div className="blog-post-actions">
        <Link
          className="btn btn-sm btn-outline-secondary"
          to={`/newEntry/edit/${entry.id}`}
          title="Edit this blog"
        >
          Edit
        </Link>
        {onDelete && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => onDelete(entry.id)}
            title="Delete this blog"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
