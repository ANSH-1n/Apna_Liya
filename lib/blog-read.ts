import { ObjectId } from 'mongodb'
import { getBlogsCollection, getBlogSlugRedirectsCollection } from '@/lib/mongodb'
import { serializeBlog, type BlogArticle, type BlogDocument } from '@/lib/blog-types'
import { sanitizeBlogHtml } from '@/lib/blog-content'

export async function getPublishedBlogArticles(limit = 100) {
  const rows = await (await getBlogsCollection())
    .find({ status: 'Published', publishedAt: { $lte: new Date() } })
    .sort({ publishedAt: -1 })
    .limit(Math.min(5000, Math.max(1, limit)))
    .toArray()
  return rows.map((row) => serializeBlog(row as BlogDocument & { _id: ObjectId }))
}

export async function getPublishedBlogArticle(slug: string) {
  const collection = await getBlogsCollection()
  const row = await collection.findOne({ slug, status: 'Published', publishedAt: { $lte: new Date() } })
  if (row) return { article: serializeBlog(row as BlogDocument & { _id: ObjectId }), redirectTo: null as string | null }

  const alias = await (await getBlogSlugRedirectsCollection()).findOne({ oldSlug: slug })
  if (!alias) return { article: null, redirectTo: null }
  const target = await collection.findOne({ slug: alias.newSlug, status: 'Published', publishedAt: { $lte: new Date() } })
  return target
    ? { article: serializeBlog(target as BlogDocument & { _id: ObjectId }), redirectTo: alias.newSlug }
    : { article: null, redirectTo: null }
}

export async function getAdminPreviewArticle(id: string): Promise<BlogArticle | null> {
  if (!ObjectId.isValid(id)) return null
  const row = await (await getBlogsCollection()).findOne({ _id: new ObjectId(id) })
  return row ? serializeBlog(row as BlogDocument & { _id: ObjectId }) : null
}

export function safePublicArticle(article: BlogArticle) {
  return { ...article, content: sanitizeBlogHtml(article.content) }
}
