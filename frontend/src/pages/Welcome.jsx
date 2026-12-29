import { useState } from 'react';
import BlogEntryList from '../components/BlogEntryList.jsx';
import useBlogs from '../useBlogs.js';

// Distinct values ignoring case, sorted.
function uniqueIgnoringCase(values) {
  const byKey = new Map(values.filter(Boolean).map((value) => [value.toLowerCase(), value]));
  return [...byKey.keys()].sort().map((key) => byKey.get(key));
}

const sameIgnoringCase = (a, b) => (a || '').toLowerCase() === b.toLowerCase();

function FilterRow({ label, options, active, onSelect }) {
  if (!options.length) {
    return null;
  }
  const buttonClass = (selected) =>
    `btn btn-sm tag-filter-btn ${selected ? 'btn-primary' : 'btn-outline-secondary'}`;

  return (
    <div className="tag-filter-row">
      <span className="tag-filter-label">{label}</span>
      <button type="button" className={buttonClass(!active)} onClick={() => onSelect(null)}>
        All
      </button>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={buttonClass(active === option)}
          onClick={() => onSelect(active === option ? null : option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export default function Welcome() {
  const { entries: allEntries, status } = useBlogs();
  const [tagFilter, setTagFilter] = useState(null);
  const [seriesFilter, setSeriesFilter] = useState(null);

  const tags = uniqueIgnoringCase(allEntries.flatMap((entry) => entry.tags || []));
  const series = uniqueIgnoringCase(allEntries.map((entry) => entry.series));
  const activeTag = tags.includes(tagFilter) ? tagFilter : null;
  const activeSeries = series.includes(seriesFilter) ? seriesFilter : null;

  const entries = allEntries.filter(
    (entry) =>
      (!activeTag || (entry.tags || []).some((tag) => sameIgnoringCase(tag, activeTag))) &&
      (!activeSeries || sameIgnoringCase(entry.series, activeSeries)),
  );

  return (
    <main className="container page pb-4">
      <header className="hero">
        <img src="img/Tentomon.gif" alt="Tentomon" />
        <div>
          <h1>Welcome</h1>
          <p>Notes on what I&apos;m building and learning.</p>
        </div>
      </header>
      <FilterRow label="Filter by tag:" options={tags} active={activeTag} onSelect={setTagFilter} />
      <FilterRow label="Filter by series:" options={series} active={activeSeries} onSelect={setSeriesFilter} />
      {status === 'loading' && <p className="status-note">Loading…</p>}
      {status === 'failed' && <p className="status-note">Blogs could not be loaded.</p>}
      {status === 'loaded' && entries.length === 0 && (
        <p className="status-note">{allEntries.length ? 'No posts match these filters.' : 'No posts yet.'}</p>
      )}
      <BlogEntryList entries={entries} />
    </main>
  );
}