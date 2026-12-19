import sanitize from 'sanitize-html';

// Editor HTML: the page title is the only H1, so any H1 inside content becomes an H2.
export const cleanHtml = (html) => html && sanitize(html, {
  allowedTags: ['h2', 'h3', 'h4', 'p', 'a', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'blockquote', 'br', 'hr', 'img', 'code', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'figure', 'figcaption'],
  allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt', 'width', 'height', 'loading'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'], ol: ['start'] },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  transformTags: {
    h1: 'h2',
    a: (tagName, a) => {
      const at = { href: a.href };
      if (a.target === '_blank') { at.target = '_blank'; at.rel = /nofollow/.test(a.rel || '') ? 'noopener nofollow' : 'noopener'; }
      return { tagName, attribs: at };
    },
    img: (tagName, a) => ({ tagName, attribs: { ...a, alt: a.alt || '', loading: 'lazy' } }),
  },
}).replace(/(<p><\/p>)+$/, '');

export function cleanDoc(doc) {
  if ('body' in doc) doc.body = cleanHtml(doc.body);
  if (Array.isArray(doc.sections)) doc.sections = doc.sections.map((s) => ({ ...s, body: cleanHtml(s.body) }));
  return doc;
}
