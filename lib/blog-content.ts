// @ts-expect-error sanitize-html is CommonJS and ships without TypeScript declarations.
import sanitizeHtml from 'sanitize-html'

export function sanitizeBlogHtml(value: string) {
  return sanitizeHtml(value, {
    allowedTags: [
      'h1', 'h2', 'h3', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's',
      'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'blockquote',
      'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'pre', 'code',
    ],
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    transformTags: {
      a: (tagName: string, attribs: Record<string, string>) => ({
        tagName,
        attribs: {
          ...attribs,
          ...(attribs.href?.startsWith('http') || attribs.target === '_blank' ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
        },
      }),
    },
    enforceHtmlBoundary: true,
  })
}

export function getArticleHeadings(safeHtml: string) {
  const headings: { id: string; text: string; level: number }[] = []
  const used = new Map<string, number>()
  const headingPattern = /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi
  let match: RegExpExecArray | null

  while ((match = headingPattern.exec(safeHtml))) {
    const text = match[2].replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
    if (!text) continue
    const base = text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    headings.push({ id: count ? `${base}-${count + 1}` : base, text, level: Number(match[1]) })
  }

  return headings
}
