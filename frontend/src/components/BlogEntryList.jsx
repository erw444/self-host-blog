import BlogSummary from './BlogSummary.jsx';

export default function BlogEntryList({ entries }) {
  return entries.map((entry, index) => (
    <div className="row" key={entry.id ?? index}>
      <BlogSummary entry={entry} />
    </div>
  ));
}
