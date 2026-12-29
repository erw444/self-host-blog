/** Sorts posts newest first; ids break ties. */
export const newestFirst = (a, b) =>
  (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0) || b.id - a.id;

/** The start of an HTML (or older plain-text) body, as plain text. */
export function excerpt(body, limit = 200) {
  // Keep the words of neighbouring blocks apart once the tags are gone.
  const spaced = (body || '').replace(/<\/(p|div|li|h[1-6]|blockquote|pre)>|<br\s*\/?>/gi, '$& ');
  // DOMParser neither runs scripts nor loads images.
  const { textContent } = new DOMParser().parseFromString(spaced, 'text/html').body;
  const text = textContent.replace(/\s+/g, ' ').trim();
  if (text.length <= limit) {
    return text;
  }
  const lastSpace = text.lastIndexOf(' ', limit);
  return `${text.slice(0, lastSpace > 0 ? lastSpace : limit).replace(/[.,;:!?]+$/, '')}…`;
}
