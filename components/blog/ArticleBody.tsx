import { getArticleHeadings, sanitizeBlogHtml } from '@/lib/blog-content'

const articleLinks: Record<string, { phrase: string; href: string }[]> = {
  'what-does-a-social-media-marketing-agency-do': [
    { phrase: 'social media marketing agency', href: '/services/digital-marketing' },
    { phrase: 'video editing and content production', href: '/pricing/video-editing' },
    { phrase: 'website development', href: '/services/web-development' },
    { phrase: 'social media marketing agency in India', href: '/pricing/social-media-marketing' },
  ],
  'social-media-marketing-services-for-business': [
    { phrase: 'social media marketing services', href: '/services/digital-marketing' },
    { phrase: 'Reels and short-form video editing', href: '/pricing/video-editing' },
    { phrase: 'website development', href: '/services/web-development' },
    { phrase: 'social media marketing services in India', href: '/pricing/social-media-marketing' },
  ],
}

function addContextualLinks(html: string, slug: string) {
  const used = new Set<string>()
  let insideAnchor = false

  return html.replace(/<[^>]+>|[^<]+/g, (part) => {
    if (part.startsWith('<')) {
      if (/^<a\b/i.test(part)) insideAnchor = true
      if (/^<\/a\s*>/i.test(part)) insideAnchor = false
      return part
    }

    if (insideAnchor) return part

    let result = part
    for (const { phrase, href } of articleLinks[slug] ?? []) {
      if (used.has(phrase)) continue
      const index = result.toLocaleLowerCase().indexOf(phrase.toLocaleLowerCase())
      if (index < 0) continue
      result = `${result.slice(0, index)}<a href="${href}">${result.slice(index, index + phrase.length)}</a>${result.slice(index + phrase.length)}`
      used.add(phrase)
    }
    return result
  })
}

export default function ArticleBody({ html, slug }: { html: string; slug: string }) {
  const safeHtml = sanitizeBlogHtml(html).replace(
    /<h([1-3])\b([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (whole: string, level: string, _attributes: string, inner: string) => {
      const text = inner.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;|&#xA0;/gi, ' ').trim()
      if (!text || (slug === 'what-does-a-social-media-marketing-agency-do' && level === '1')) return ''
      return whole
    },
  )
  const headings = getArticleHeadings(safeHtml)
  const linkedHtml = addContextualLinks(safeHtml, slug)
  let headingIndex = 0
  const htmlWithAnchors = linkedHtml.replace(/<(h[23])\b([^>]*)>([\s\S]*?)<\/\1>/gi, (whole: string, tag: string, attrs: string, inner: string) => {
    const heading = headings[headingIndex++]
    return heading ? `<${tag}${attrs} id="${heading.id}">${inner}</${tag}>` : whole
  })

  return <div className="blog-prose" dangerouslySetInnerHTML={{ __html: htmlWithAnchors }} />
}
