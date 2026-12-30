import Quill from 'quill';
import { useEffect, useRef } from 'react';

// Quill 2 saves every list as a flat <ol>, using data-list for the type and
// ql-indent-N for nesting. The display styles in styles/blog.css (here and in
// the public frontend) recreate the lists wherever posts are rendered without
// Quill.
const TOOLBAR = [
  ['bold', 'italic'],
  ['link', 'blockquote', 'code-block', 'image'],
  [{ list: 'ordered' }, { list: 'bullet' }],
];

// Quill renders an empty editor as "<p><br></p>"; treat that (and
// whitespace-only markup) as empty so the backend's required-body check still
// rejects blank posts.
function isEmptyHtml(html) {
  const text = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();
  return text === '' && !/<img/i.test(html);
}

/** Replaces the editor's content with a stored blog body. */
export function setEditorBody(quill, body) {
  // New bodies are stored as HTML; older ones are plain text.
  if (/^\s*</.test(body)) {
    // Quill 2's convert() takes a { html, text } object; passing a bare string
    // would silently produce an empty delta.
    quill.setContents(quill.clipboard.convert({ html: body, text: '' }));
  } else {
    quill.setText(body);
  }
}

/** `ref` receives the Quill instance; `onChange` receives the body as HTML. */
export default function RichTextEditor({ ref, onChange }) {
  const containerRef = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    // Quill adds its toolbar next to the element it is given, so both live in a
    // container that can be emptied on unmount.
    const container = containerRef.current;
    const element = container.appendChild(document.createElement('div'));
    element.id = 'editor-container';
    element.className = 'form-control';

    const quill = new Quill(element, {
      modules: { toolbar: TOOLBAR },
      placeholder: 'Compose an epic...',
      theme: 'snow',
    });
    quill.on('text-change', () => {
      // HTML rather than getText(), so formatting and images survive.
      const html = quill.root.innerHTML;
      onChangeRef.current(isEmptyHtml(html) ? '' : html);
    });
    ref.current = quill;

    return () => {
      ref.current = null;
      container.replaceChildren();
    };
  }, [ref]);

  return <div ref={containerRef} />;
}
