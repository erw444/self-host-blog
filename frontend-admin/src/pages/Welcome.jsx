import { useEffect, useState } from 'react';
import { deleteBlog, getBlogs } from '../api.js';
import BlogEntryList from '../components/BlogEntryList.jsx';
import { useDialog } from '../components/DialogProvider.jsx';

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
    <div className="row tag-filter-row">
      <div className="col">
        <span className="tag-filter-label">{label}</span>{' '}
        <button type="button" className={buttonClass(!active)} onClick={() => onSelect(null)}>
          All
        </button>{' '}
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
    </div>
  );
}

export default function Welcome() {
  const showDialog = useDialog();
  const [allEntries, setAllEntries] = useState([]);
  const [tagFilter, setTagFilter] = useState(null);
  const [seriesFilter, setSeriesFilter] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getBlogs().then((entries) => {
      if (!cancelled) {
        setAllEntries(entries || []);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const tags = uniqueIgnoringCase(allEntries.flatMap((entry) => entry.tags || []));
  const series = uniqueIgnoringCase(allEntries.map((entry) => entry.series));
  // A filter is dropped once the last blog holding it has been deleted.
  const activeTag = tags.includes(tagFilter) ? tagFilter : null;
  const activeSeries = series.includes(seriesFilter) ? seriesFilter : null;

  const entries = allEntries.filter(
    (entry) =>
      (!activeTag || (entry.tags || []).some((tag) => sameIgnoringCase(tag, activeTag))) &&
      (!activeSeries || sameIgnoringCase(entry.series, activeSeries)),
  );

  const remove = (id) =>
    deleteBlog(id).then(
      () => setAllEntries((current) => current.filter((entry) => entry.id !== id)),
      () => showDialog('Blog could not be deleted.'),
    );

  const confirmDelete = (id) =>
    showDialog({
      title: 'Delete blog',
      content: 'Are you sure you want to delete this blog? This cannot be undone.',
      buttons: [
        { text: 'Delete', className: 'btn-danger', action: () => remove(id) },
        { text: 'Cancel', className: 'btn-secondary' },
      ],
    });

  return (
    <div className="container">
      <FilterRow label="Filter by tag:" options={tags} active={activeTag} onSelect={setTagFilter} />
      <FilterRow label="Filter by series:" options={series} active={activeSeries} onSelect={setSeriesFilter} />
      <BlogEntryList entries={entries} onDelete={confirmDelete} />
    </div>
  );
}
