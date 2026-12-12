import { canonicalUrl } from './canonical.ts'
import { blogStatuses, slugify, type BlogArticle, type BlogDocument } from './blog-types.ts'
import { sanitizeBlogHtml } from './blog-content.ts'

export class BlogInputError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BlogInputError'
  }
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLength) : ''
}

function cleanList(value: unknown, maxItems: number, maxLength: number) {
  if (!Array.isArray(value)) return []
  return Array.from(new Set(value.map((item) => cleanText(item, maxLength)).filter(Boolean))).slice(0, maxItems)
}

function validWebUrl(value: string) {
  if (!value) return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

export function normalizeArticleInput(input: unknown, existing?: BlogDocument): Omit<BlogDocument, 'createdAt' | 'updatedAt'> {
  if (!input || typeof input !== 'object') throw new BlogInputError('Article data is required')
  const data = input as Record<string, unknown>
  const title = cleanText(data.title, 180)
  const slugInput = cleanText(data.slug, 160)
  const slug = slugify(slugInput || title)
  const excerpt = cleanText(data.excerpt, 500)
  const rawContent = typeof data.content === 'string' ? data.content : ''
  if (rawContent.length > 500_000) throw new BlogInputError('Article content is too large (maximum 500 KB)')
  const content = sanitizeBlogHtml(rawContent)
  const statusInput = data.status ?? existing?.status ?? 'Draft'
  if (!blogStatuses.includes(statusInput as (typeof blogStatuses)[number])) throw new BlogInputError('Choose a valid publishing status')
  const status = statusInput as BlogArticle['status']
  const now = new Date()
  const scheduledAtRaw = cleanText(data.scheduledAt, 80)
  const requestedScheduledAt = scheduledAtRaw ? new Date(scheduledAtRaw) : null
  if (status === 'Scheduled' && (!requestedScheduledAt || Number.isNaN(requestedScheduledAt.getTime()) || requestedScheduledAt <= now)) {
    throw new BlogInputError('Choose a future date and time to schedule this article')
  }
  if ((status === 'Published' || status === 'Scheduled') && (!title || !excerpt || !content)) {
    throw new BlogInputError('Published and scheduled articles need a title, short description, and article content')
  }
  if (!title || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new BlogInputError('Enter a valid title and URL slug')

  const featuredImage = validWebUrl(cleanText(data.featuredImage, 2048))
    || (typeof data.featuredImage === 'string' && data.featuredImage.startsWith('/') && !data.featuredImage.startsWith('//') ? data.featuredImage : '')
  const rawCanonical = cleanText(data.canonicalUrl, 2048)
  const canonical = canonicalUrl(`/blog/${slug}`)
  const previousCanonical = existing ? canonicalUrl(`/blog/${existing.slug}`) : ''
  if (rawCanonical && rawCanonical !== canonical && rawCanonical !== previousCanonical && rawCanonical !== existing?.canonicalUrl) {
    throw new BlogInputError('Canonical URL must match this article’s published URL')
  }

  const publishedAt = status === 'Published'
    ? existing?.publishedAt ?? now
    : null

  return {
    title,
    slug,
    excerpt,
    content,
    featuredImage,
    imageAlt: cleanText(data.imageAlt, 250),
    author: cleanText(data.author, 120) || 'SniperCoders',
    category: cleanText(data.category, 80) || 'General',
    tags: cleanList(data.tags, 20, 40),
    seoTitle: cleanText(data.seoTitle, 180) || title,
    metaDescription: cleanText(data.metaDescription, 320) || excerpt,
    focusKeyword: cleanText(data.focusKeyword, 100),
    secondaryKeywords: cleanList(data.secondaryKeywords, 20, 100),
    canonicalUrl: canonical,
    ogTitle: cleanText(data.ogTitle, 180) || cleanText(data.seoTitle, 180) || title,
    ogDescription: cleanText(data.ogDescription, 320) || cleanText(data.metaDescription, 320) || excerpt,
    ogImage: validWebUrl(cleanText(data.ogImage, 2048)) || featuredImage,
    status,
    publishedAt,
    scheduledAt: status === 'Scheduled' ? requestedScheduledAt : null,
  }
}
