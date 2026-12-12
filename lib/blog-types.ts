export const blogStatuses = ['Draft', 'Published', 'Scheduled', 'Archived'] as const
export type BlogStatus = (typeof blogStatuses)[number]

export type BlogArticle = {
  _id?: string
  title: string
  slug: string
  excerpt: string
  content: string
  featuredImage: string
  imageAlt: string
  author: string
  category: string
  tags: string[]
  seoTitle: string
  metaDescription: string
  focusKeyword: string
  secondaryKeywords: string[]
  canonicalUrl: string
  ogTitle: string
  ogDescription: string
  ogImage: string
  status: BlogStatus
  publishedAt: string | null
  scheduledAt: string | null
  createdAt: string
  updatedAt: string
}

export type BlogDocument = Omit<BlogArticle, '_id' | 'publishedAt' | 'scheduledAt' | 'createdAt' | 'updatedAt'> & {
  publishedAt: Date | null
  scheduledAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export type BlogSlugRedirect = {
  oldSlug: string
  newSlug: string
  createdAt: Date
}

export function slugify(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
    .replace(/-+$/g, '')
}

export function serializeBlog(article: BlogDocument & { _id: { toString(): string } }): BlogArticle {
  return {
    ...article,
    _id: article._id.toString(),
    publishedAt: article.publishedAt?.toISOString() ?? null,
    scheduledAt: article.scheduledAt?.toISOString() ?? null,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
  }
}

export function readingTime(html: string) {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&[a-z0-9#]+;/gi, ' ')
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 220))
}

export function isCloudinaryImageUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com'
  } catch {
    return false
  }
}
