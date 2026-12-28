import { useEffect, useRef, useState } from 'react';

export default function TagPicker({ allTags, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const [newTag, setNewTag] = useState('');
  const dropdownRef = useRef(null);

  // The open menu covers the fields below it, so close it on an outside click.
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const closeOnOutsideClick = (event) => {
      if (!dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [open]);

  const remove = (tag) => onChange(selected.filter((candidate) => candidate !== tag));
  const add = (tag) => !selected.includes(tag) && onChange([...selected, tag]);
  const toggle = (tag) => (selected.includes(tag) ? remove(tag) : add(tag));

  const addNewTag = () => {
    const tag = newTag.trim();
    setNewTag('');
    if (tag) {
      add(tag);
    }
  };

  const handleClick = (action) => (event) => {
    event.preventDefault();
    action();
  };

  return (
    <div className="form-group">
      <label htmlFor="tags">
        Tags: <small className="form-text text-muted">(pick existing tags or add a new one)</small>
      </label>
      {selected.length > 0 && (
        <div className="tag-selected">
          {selected.map((tag) => (
            <span className="badge badge-secondary tag-badge" key={tag}>
              {tag} <a href="#" onClick={handleClick(() => remove(tag))} title="Remove tag">&times;</a>
            </span>
          ))}
        </div>
      )}
      <div className="dropdown" ref={dropdownRef}>
        <button
          type="button"
          className="btn btn-default btn-block dropdown-toggle"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Choose from existing tags <span className="caret"></span>
        </button>
        <ul className={`dropdown-menu tag-dropdown-menu${open ? ' show' : ''}`}>
          {!allTags.length && <li className="tag-dropdown-empty">No tags yet — add one below</li>}
          {allTags.map((tag) => (
            <li key={tag}>
              <a
                href="#"
                className={selected.includes(tag) ? 'tag-option-selected' : undefined}
                onClick={handleClick(() => toggle(tag))}
              >
                {tag}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="input-group tag-add-row">
        <input
          className="form-control"
          id="tags"
          type="text"
          placeholder="Add a new tag..."
          value={newTag}
          onChange={(event) => setNewTag(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault(); // do not submit the blog form
              addNewTag();
            }
          }}
        />
        <span className="input-group-btn">
          <button className="btn btn-outline-secondary" type="button" onClick={addNewTag}>Add</button>
        </span>
      </div>
    </div>
  );
}
