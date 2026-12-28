import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { createBlog, getBlogs, updateBlog } from '../api.js';
import { useDialog } from '../components/DialogProvider.jsx';
import RichTextEditor, { setEditorBody } from '../components/RichTextEditor.jsx';
import TagPicker from '../components/TagPicker.jsx';

const distinctSorted = (values) => [...new Set(values.filter(Boolean))].sort();

/** The "new blog" form, or the edit form when `editId` is set. */
export default function NewEntry({ editId }) {
  const showDialog = useDialog();
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const [model, setModel] = useState({});
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [postedCount, setPostedCount] = useState(0);

  const updateModel = (changes) => setModel((current) => ({ ...current, ...changes }));

  // One fetch feeds both the dropdown options (existing series/tags) and the
  // edit prefill.
  useEffect(() => {
    let cancelled = false;
    getBlogs().then(
      (entries) => {
        if (cancelled) {
          return;
        }
        setSeriesOptions(distinctSorted(entries.map((entry) => entry.series)));
        setAllTags(distinctSorted(entries.flatMap((entry) => entry.tags || [])));
        if (!editId) {
          return;
        }
        const entry = entries.find((candidate) => candidate.id === editId);
        if (!entry) {
          showDialog('Blog was not found.');
          navigate('/welcome');
          return;
        }
        updateModel({
          blogTitle: entry.title,
          blogTags: entry.tags || [],
          blogSeries: entry.series,
        });
        setEditorBody(editorRef.current, entry.body || '');
      },
      () => {
        if (!cancelled) {
          showDialog('Existing blogs could not be loaded.');
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [editId, navigate, showDialog]);

  const submit = (event) => {
    event.preventDefault();
    const blog = {
      ...model,
      blogTitle: model.blogTitle?.trim(),
      blogSeries: model.blogSeries?.trim(),
    };
    const request = editId ? updateBlog(editId, blog) : createBlog(blog);
    request.then(
      () => {
        if (editId) {
          navigate('/welcome');
          showDialog('Blog has been updated.');
        } else {
          setModel({});
          setPostedCount((count) => count + 1);
          editorRef.current?.setContents([{ insert: '\n' }]);
          showDialog('Blog has been posted.');
        }
      },
      () => showDialog(editId ? 'Blog was not updated.' : 'Blog was not posted.'),
    );
  };

  return (
    <main role="main" className="container">
      <div id="form-container" className="container">
        <form onSubmit={submit}>
          <div className="row">
            <div className="col-xs-8">
              <div className="form-group">
                <label htmlFor="title">Title:</label>
                <input
                  className="form-control"
                  id="title"
                  name="title"
                  type="text"
                  value={model.blogTitle ?? ''}
                  onChange={(event) => updateModel({ blogTitle: event.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-xs-8">
              <div className="form-group">
                <label htmlFor="series">
                  Series: <small className="form-text text-muted">(pick an existing series or type a new one)</small>
                </label>
                <input
                  className="form-control"
                  id="series"
                  name="series"
                  type="text"
                  list="series-options"
                  placeholder="Select or type a series..."
                  value={model.blogSeries ?? ''}
                  onChange={(event) => updateModel({ blogSeries: event.target.value })}
                />
                <datalist id="series-options">
                  {seriesOptions.map((series) => <option key={series} value={series} />)}
                </datalist>
              </div>
            </div>
          </div>
          <div className="form-group">
            <label>Body:</label>
            <RichTextEditor ref={editorRef} onChange={(blogBody) => updateModel({ blogBody })} />
          </div>
          <div className="row">
            <div className="col-xs-8">
              <TagPicker
                // Remounting closes the dropdown after a post.
                key={postedCount}
                allTags={allTags}
                selected={model.blogTags || []}
                onChange={(blogTags) => updateModel({ blogTags })}
              />
            </div>
          </div>
          <div className="row">
            <button className="btn btn-primary" type="submit">{editId ? 'Update Blog' : 'Add Blog'}</button>
          </div>
        </form>
      </div>
    </main>
  );
}
