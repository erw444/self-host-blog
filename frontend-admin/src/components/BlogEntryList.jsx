import BlogSummary from './BlogSummary.jsx';

export default function BlogEntryList({ entries, onDelete }) {
  return entries.map((entry) => (
    <BlogSummary entry={entry} onDelete={onDelete} preview key={entry.id} />
  ));
}
