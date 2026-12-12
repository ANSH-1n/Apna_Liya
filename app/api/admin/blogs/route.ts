import { NextResponse } from 'next/server'
import type { Filter, Sort } from 'mongodb'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getBlogsCollection, getBlogSlugRedirectsCollection } from '@/lib/mongodb'
import { blogStatuses, serializeBlog, type BlogDocument } from '@/lib/blog-types'
import { BlogInputError, normalizeArticleInput } from '@/lib/blog-validation'
import { revalidatePath } from 'next/cache'

export const runtime = 'nodejs'

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return json({ ok: false, message: 'Unauthorized' }, 401)

  try {
    const params = new URL(request.url).searchParams
    const page = Math.max(1, Number(params.get('page')) || 1)
    const limit = Math.min(50, Math.max(1, Number(params.get('limit')) || 10))
    const status = params.get('status') || ''
    const category = params.get('category')?.trim() || ''
    const search = params.get('q')?.trim().slice(0, 100) || ''
    const sortKey = params.get('sort') || 'updatedAt'
    const direction = params.get('direction') === 'asc' ? 1 : -1
    const allowedSorts: Record<string, keyof BlogDocument> = {
      title: 'title', category: 'category', author: 'author', status: 'status',
      publishedAt: 'publishedAt', updatedAt: 'updatedAt', createdAt: 'createdAt',
    }
    const sort: Sort = { [allowedSorts[sortKey] ?? 'updatedAt']: direction }
    const filter: Filter<BlogDocument> = {}
    if (blogStatuses.includes(status as (typeof blogStatuses)[number])) filter.status = status as BlogDocument['status']
    if (category) filter.category = category
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      filter.$or = [{ title: { $regex: escaped, $options: 'i' } }, { excerpt: { $regex: escaped, $options: 'i' } }, { tags: { $regex: escaped, $options: 'i' } }]
    }

    const collection = await getBlogsCollection()
    const [articles, total, totalArticles, publishedArticles, draftArticles, scheduledArticles, recentlyUpdated, categories] = await Promise.all([
      collection.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).toArray(),
      collection.countDocuments(filter),
      collection.countDocuments({}),
      collection.countDocuments({ status: 'Published' }),
      collection.countDocuments({ status: 'Draft' }),
      collection.countDocuments({ status: 'Scheduled' }),
      collection.find({}).sort({ updatedAt: -1 }).limit(5).project({ title: 1, slug: 1, updatedAt: 1, status: 1 }).toArray(),
      collection.distinct('category'),
    ])

    return json({
      ok: true,
      articles: articles.map((article) => serializeBlog(article as BlogDocument & { _id: { toString(): string } })),
      total,
      page,
      pageCount: Math.max(1, Math.ceil(total / limit)),
      stats: { totalArticles, publishedArticles, draftArticles, scheduledArticles },
      recentlyUpdated: recentlyUpdated.map((article) => ({ ...article, _id: article._id.toString(), updatedAt: article.updatedAt.toISOString() })),
      categories: categories.filter((value): value is string => typeof value === 'string').sort(),
    })
  } catch (error) {
    console.error('Failed to list blog articles', error)
    return json({ ok: false, message: 'Unable to load articles' }, 500)
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return json({ ok: false, message: 'Unauthorized' }, 401)

  try {
    const body = await request.json()
    const article = normalizeArticleInput(body.article)
    const collection = await getBlogsCollection()
    const redirects = await getBlogSlugRedirectsCollection()
    if (await redirects.findOne({ oldSlug: article.slug })) return json({ ok: false, message: 'That slug is reserved by an old article URL' }, 409)
    const now = new Date()
    const result = await collection.insertOne({ ...article, createdAt: now, updatedAt: now })
    revalidatePath('/blog')
    revalidatePath('/sitemap.xml')
    return json({ ok: true, id: result.insertedId.toString() }, 201)
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 11000) return json({ ok: false, message: 'An article already uses that URL slug' }, 409)
    if (error instanceof BlogInputError) return json({ ok: false, message: error.message }, 400)
    console.error('Failed to create blog article', error)
    return json({ ok: false, message: 'Unable to save article' }, 500)
  }
}
