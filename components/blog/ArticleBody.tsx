import { getArticleHeadings, sanitizeBlogHtml } from '@/lib/blog-content'

export default function ArticleBody({ html }: { html: string }) {
  const safeHtml = sanitizeBlogHtml(html)
  const headings = getArticleHeadings(safeHtml)
  let headingIndex = 0
  const htmlWithAnchors = safeHtml.replace(/<(h[23])\b([^>]*)>([\s\S]*?)<\/\1>/gi, (whole: string, tag: string, attrs: string, inner: string) => {
    const heading = headings[headingIndex++]
    return heading ? `<${tag}${attrs} id="${heading.id}">${inner}</${tag}>` : whole
  })

  return <div className="blog-prose" dangerouslySetInnerHTML={{ __html: htmlWithAnchors }} />
}
