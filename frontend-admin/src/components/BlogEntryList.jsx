import BlogSummary from './BlogSummary.jsx';

export default function BlogEntryList({ entries, onDelete }) {
  return entries.map((entry) => (
    <div className="row" key={entry.id}>
      <BlogSummary entry={entry} onDelete={onDelete} />
    </div>
  ));
}
