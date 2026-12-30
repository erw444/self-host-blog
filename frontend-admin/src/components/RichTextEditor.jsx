import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import codeIcon from 'bootstrap-icons/icons/code-slash.svg?raw';
import imageIcon from 'bootstrap-icons/icons/image.svg?raw';
import linkIcon from 'bootstrap-icons/icons/link-45deg.svg?raw';
import orderedListIcon from 'bootstrap-icons/icons/list-ol.svg?raw';
import bulletListIcon from 'bootstrap-icons/icons/list-ul.svg?raw';
import quoteIcon from 'bootstrap-icons/icons/quote.svg?raw';
import boldIcon from 'bootstrap-icons/icons/type-bold.svg?raw';
import italicIcon from 'bootstrap-icons/icons/type-italic.svg?raw';
import { useImperativeHandle, useRef } from 'react';

const IMAGE_TYPES = ['image/png', 'image/jpeg'];

// Images are stored inside the post as data URLs.
function insertImages(view, files, position) {
  const images = [...files].filter((file) => IMAGE_TYPES.includes(file.type));
  for (const file of images) {
    const reader = new FileReader();
    reader.onload = () => {
      const image = view.state.schema.nodes.image.create({ src: reader.result });
      const { tr } = view.state;
      view.dispatch(position === undefined ? tr.replaceSelectionWith(image) : tr.insert(position, image));
    };
    reader.readAsDataURL(file);
  }
  return images.length > 0;
}

const EXTENSIONS = [
  // Everything in the starter kit stays enabled, even without a button, so that
  // headings and the like survive pasting and editing.
  StarterKit.configure({
    link: { openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer' } },
  }),
  Image.configure({ inline: true, allowBase64: true }),
  Placeholder.configure({ placeholder: 'Compose an epic...' }),
];

const EDITOR_PROPS = {
  // Styled like a published post.
  attributes: { class: 'blog-post-body', role: 'textbox', 'aria-label': 'Body', 'aria-multiline': 'true' },
  // Pasted web content brings its own HTML; only bare image files need help.
  handlePaste: (view, event) =>
    !event.clipboardData?.getData('text/html') && insertImages(view, event.clipboardData?.files ?? []),
  handleDrop: (view, event, slice, moved) => {
    const position = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
    const handled = !moved && insertImages(view, event.dataTransfer?.files ?? [], position);
    if (handled) {
      event.preventDefault();
    }
    return handled;
  },
};

function editLink(editor) {
  const url = window.prompt('Link URL (leave empty to remove):', editor.getAttributes('link').href ?? '')?.trim();
  if (url === undefined) {
    return;
  }
  const chain = editor.chain().focus().extendMarkRange('link');
  if (!url) {
    chain.unsetLink().run();
  } else if (editor.state.selection.empty && !editor.isActive('link')) {
    chain.insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run();
  } else {
    chain.setLink({ href: url }).run();
  }
}

const toggle = (command) => (editor) => editor.chain().focus()[command]().run();

// The toolbar, in groups. The image button has no `run`: it opens a file picker.
const BUTTON_GROUPS = [
  [
    { name: 'bold', title: 'Bold', icon: boldIcon, run: toggle('toggleBold') },
    { name: 'italic', title: 'Italic', icon: italicIcon, run: toggle('toggleItalic') },
    { name: 'link', title: 'Link', icon: linkIcon, run: editLink },
  ],
  [
    { name: 'blockquote', title: 'Quote', icon: quoteIcon, run: toggle('toggleBlockquote') },
    { name: 'codeBlock', title: 'Code block', icon: codeIcon, run: toggle('toggleCodeBlock') },
    { name: 'image', title: 'Image', icon: imageIcon },
  ],
  [
    { name: 'orderedList', title: 'Numbered list', icon: orderedListIcon, run: toggle('toggleOrderedList') },
    { name: 'bulletList', title: 'Bullet list', icon: bulletListIcon, run: toggle('toggleBulletList') },
  ],
];

function Toolbar({ editor }) {
  const fileRef = useRef(null);
  const active = useEditorState({
    editor,
    selector: () => Object.fromEntries(BUTTON_GROUPS.flat().map(({ name }) => [name, editor.isActive(name)])),
  });

  const pickImages = (event) => {
    insertImages(editor.view, event.target.files);
    event.target.value = ''; // so the same file can be picked again
    editor.commands.focus();
  };

  return (
    <div className="editor-toolbar" role="toolbar" aria-label="Formatting">
      {BUTTON_GROUPS.map((buttons) => (
        <div className="editor-toolbar-group" key={buttons[0].name}>
          {buttons.map(({ name, title, icon, run }) => (
            <button
              key={name}
              type="button"
              className={`editor-tool${active[name] ? ' active' : ''}`}
              title={title}
              aria-label={title}
              aria-pressed={active[name]}
              onClick={() => (run ? run(editor) : fileRef.current.click())}
            >
              {/* The SVG comes from the bootstrap-icons package, not from users. */}
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} />
            </button>
          ))}
        </div>
      ))}
      <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(', ')} multiple hidden onChange={pickImages} />
    </div>
  );
}

// Tiptap writes a blank line as <p></p>, which a browser renders with no height.
// Trailing blank lines are dropped.
function toStoredHtml(editor) {
  return editor
    .getHTML()
    .replace(/(<p><\/p>)+$/, '')
    .replaceAll('<p></p>', '<p><br></p>');
}

// Treat whitespace-only markup as empty, so that the backend's required-body
// check still rejects blank posts.
function isEmptyHtml(html) {
  const text = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();
  return text === '' && !/<(img|hr)/i.test(html);
}

// Reverses toStoredHtml: Tiptap would read the <br> of a blank line as an extra
// line break. The oldest posts are plain text, one paragraph per line.
function toEditorContent(body) {
  if (/^\s*</.test(body)) {
    return body.replaceAll('<p><br></p>', '<p></p>');
  }
  return {
    type: 'doc',
    content: body.split('\n').map((line) => ({
      type: 'paragraph',
      content: line ? [{ type: 'text', text: line }] : [],
    })),
  };
}

/** Replaces the editor's content with a stored blog body. */
export function setEditorBody(editor, body) {
  // Loading a post is not something to undo.
  editor.chain().setMeta('addToHistory', false).setContent(toEditorContent(body)).run();
}

/** `ref` receives the Tiptap editor; `onChange` receives the body as HTML. */
export default function RichTextEditor({ ref, onChange }) {
  const editor = useEditor({
    extensions: EXTENSIONS,
    editorProps: EDITOR_PROPS,
    onUpdate: () => {
      const html = toStoredHtml(editor);
      onChange(isEmptyHtml(html) ? '' : html);
    },
  });
  useImperativeHandle(ref, () => editor, [editor]);

  return (
    <div className="editor">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
