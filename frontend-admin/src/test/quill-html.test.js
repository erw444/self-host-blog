import { describe, expect, it } from 'vitest';

import { toEditorHtml } from '../quillHtml.js';

const item = (type, text, depth = 0) =>
  `<li data-list="${type}"${depth ? ` class="ql-indent-${depth}"` : ''}><span class="ql-ui" contenteditable="false"></span>${text}</li>`;

describe('toEditorHtml', () => {
  it('nests Quill flat lists', () => {
    const body = `<ol>${item('bullet', 'a')}${item('bullet', 'b', 1)}${item('bullet', 'c', 2)}${item('bullet', 'd')}</ol>`;

    expect(toEditorHtml(body)).toBe('<ul><li>a<ul><li>b<ul><li>c</li></ul></li></ul></li><li>d</li></ul>');
  });

  it('keeps numbering across bullets, restarting it at deeper levels', () => {
    const body = `<ol>${[
      item('ordered', '1'),
      item('ordered', 'a', 1),
      item('ordered', '2'),
      item('ordered', 'a again', 1),
      item('bullet', 'dot'),
      item('ordered', '3'),
    ].join('')}</ol>`;

    expect(toEditorHtml(body)).toBe(
      '<ol><li>1<ol><li>a</li></ol></li><li>2<ol><li>a again</li></ol></li></ol>'
        + '<ul><li>dot</li></ul>'
        + '<ol start="3"><li>3</li></ol>',
    );
  });

  it('nests the indented lists of Quill 1', () => {
    expect(toEditorHtml('<ul><li>a</li><li class="ql-indent-1">b</li></ul>'))
      .toBe('<ul><li>a<ul><li>b</li></ul></li></ul>');
  });

  it('turns Quill code blocks into <pre>, keeping empty lines', () => {
    const line = (text) => `<div class="ql-code-block" data-language="plain">${text}</div>`;
    const body = `<div class="ql-code-block-container">${line('if (a &lt; b) {')}${line('<br>')}${line('  }')}</div>`;

    expect(toEditorHtml(body)).toBe('<pre><code>if (a &lt; b) {\n\n  }</code></pre>');
  });

  it('splits the oldest, plain-text bodies into escaped paragraphs', () => {
    expect(toEditorHtml('first\nx < y')).toBe('<p>first</p><p>x &lt; y</p>');
  });
});
