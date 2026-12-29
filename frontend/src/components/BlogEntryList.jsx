import BlogSummary from './BlogSummary.jsx';

export default function BlogEntryList({ entries }) {
  return entries.map((entry, index) => <BlogSummary entry={entry} preview key={entry.id ?? index} />);
}
