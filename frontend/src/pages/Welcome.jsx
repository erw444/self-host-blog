import BlogEntryList from '../components/BlogEntryList.jsx';
import { blogEntries } from '../entries.js';

export default function Welcome() {
  return (
    <div className="container">
      <BlogEntryList entries={blogEntries} />
    </div>
  );
}
