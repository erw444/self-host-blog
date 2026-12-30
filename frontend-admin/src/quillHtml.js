// Posts written with the previous editor (Quill) are converted to standard HTML
// as they are opened, so that Tiptap keeps their formatting.

const depthOf = (li) => Number(li.className.match(/\bql-indent-(\d)\b/)?.[1] ?? 0);

// Quill 2 marks each item's type; Quill 1 used real <ul> and <ol> elements.
const tagOf = (li) => {
  const type = li.getAttribute('data-list');
  if (!type) {
    return li.parentElement.tagName;
  }
  return type === 'ordered' ? 'OL' : 'UL';
};

/** Rebuilds one flat Quill list as nested <ul>/<ol> lists. */
function nestList(flatList) {
  const doc = flatList.ownerDocument;
  const result = doc.createDocumentFragment();
  const open = []; // the lists being filled, outermost first
  const counts = []; // numbered items so far at each depth

  for (const li of [...flatList.children]) {
    const depth = depthOf(li);
    const tag = tagOf(li);
    while (open.at(-1)?.depth > depth || (open.at(-1)?.depth === depth && open.at(-1).list.tagName !== tag)) {
      open.pop();
    }
    if (open.at(-1)?.depth !== depth) {
      const list = doc.createElement(tag);
      // A numbered list interrupted by bullets carries on where it left off.
      if (tag === 'OL' && counts[depth]) {
        list.start = counts[depth] + 1;
      }
      (open.at(-1)?.list.lastElementChild ?? result).append(list);
      open.push({ depth, list });
    }
    counts.length = depth + 1; // deeper levels start over
    if (tag === 'OL') {
      counts[depth] = (counts[depth] ?? 0) + 1;
    }
    li.removeAttribute('data-list');
    li.removeAttribute('class');
    open.at(-1).list.append(li);
  }

  flatList.replaceWith(result);
}

/** Turns a stored blog body into HTML for the editor. */
export function toEditorHtml(body) {
  const doc = new DOMParser().parseFromString('', 'text/html');

  // The oldest posts are plain text.
  if (!/^\s*</.test(body)) {
    for (const line of body.split('\n')) {
      doc.body.appendChild(doc.createElement('p')).textContent = line;
    }
    return doc.body.innerHTML;
  }

  doc.body.innerHTML = body;

  doc.body.querySelectorAll('.ql-ui').forEach((marker) => marker.remove());

  for (const list of doc.body.querySelectorAll('ol, ul')) {
    if (list.querySelector(':scope > li[data-list], :scope > li[class*="ql-indent-"]')) {
      nestList(list);
    }
  }

  for (const block of doc.body.querySelectorAll('.ql-code-block-container')) {
    const pre = doc.createElement('pre');
    pre.appendChild(doc.createElement('code')).textContent = [...block.querySelectorAll('.ql-code-block')]
      .map((line) => line.textContent)
      .join('\n');
    block.replaceWith(pre);
  }

  // A blank line. Tiptap would read the <br> as an extra line break.
  for (const paragraph of doc.body.querySelectorAll('p')) {
    if (paragraph.childNodes.length === 1 && paragraph.firstChild.nodeName === 'BR') {
      paragraph.replaceChildren();
    }
  }

  return doc.body.innerHTML;
}
