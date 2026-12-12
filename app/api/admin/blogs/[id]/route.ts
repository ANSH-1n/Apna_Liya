import { NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getBlogsCollection, getBlogSlugRedirectsCollection } from '@/lib/mongodb'
import { serializeBlog, type BlogDocument } from '@/lib/blog-types'
import { BlogInputError, normalizeArticleInput } from '@/lib/blog-validation'

export const runtime = 'nodejs'
type RouteContext = { params: Promise<{ id: string }> }

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function getId(context: RouteContext) {
  const { id } = await context.params
  return ObjectId.isValid(id) ? new ObjectId(id) : null
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) return json({ ok: false, message: 'Unauthorized' }, 401)
  const id = await getId(context)
  if (!id) return json({ ok: false, message: 'Article not found' }, 404)

  try {
    const article = await (await getBlogsCollection()).findOne({ _id: id })
    return article ? json({ ok: true, article: serializeBlog(article as BlogDocument & { _id: { toString(): string } }) }) : json({ ok: false, message: 'Article not found' }, 404)
  } catch {
    return json({ ok: false, message: 'Unable to load article' }, 500)
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) return json({ ok: false, message: 'Unauthorized' }, 401)
  const id = await getId(context)
  if (!id) return json({ ok: false, message: 'Article not found' }, 404)

  try {
    const collection = await getBlogsCollection()
    const existing = await collection.findOne({ _id: id })
    if (!existing) return json({ ok: false, message: 'Article not found' }, 404)
    const { article: input } = await request.json()
    const next = normalizeArticleInput(input, existing)
    const collision = await collection.findOne({ slug: next.slug, _id: { $ne: id } }, { projection: { _id: 1 } })
    if (collision) return json({ ok: false, message: 'An article already uses that URL slug' }, 409)
    const redirects = await getBlogSlugRedirectsCollection()
    const reserved = await redirects.findOne({ oldSlug: next.slug, newSlug: { $ne: existing.slug } })
    if (reserved) return json({ ok: false, message: 'That slug is reserved by an old article URL' }, 409)

    const now = new Date()
    await collection.updateOne({ _id: id }, { $set: { ...next, updatedAt: now } })
    if (existing.slug !== next.slug) {
      await redirects.updateMany({ newSlug: existing.slug }, { $set: { newSlug: next.slug } })
      await redirects.updateOne(
        { oldSlug: existing.slug },
        { $set: { oldSlug: existing.slug, newSlug: next.slug, createdAt: now } },
        { upsert: true },
      )
    }
    await redirects.deleteOne({ oldSlug: next.slug })
    revalidatePath('/blog')
    revalidatePath(`/blog/${existing.slug}`)
    revalidatePath(`/blog/${next.slug}`)
    revalidatePath('/sitemap.xml')
    return json({ ok: true })
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 11000) return json({ ok: false, message: 'An article already uses that URL slug' }, 409)
    if (error instanceof BlogInputError) return json({ ok: false, message: error.message }, 400)
    console.error('Failed to update blog article', error)
    return json({ ok: false, message: 'Unable to update article' }, 500)
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) return json({ ok: false, message: 'Unauthorized' }, 401)
  const id = await getId(context)
  if (!id) return json({ ok: false, message: 'Article not found' }, 404)

  try {
    const collection = await getBlogsCollection()
    const article = await collection.findOne({ _id: id }, { projection: { slug: 1 } })
    if (!article) return json({ ok: false, message: 'Article not found' }, 404)
    await collection.deleteOne({ _id: id })
    await (await getBlogSlugRedirectsCollection()).deleteMany({ $or: [{ oldSlug: article.slug }, { newSlug: article.slug }] })
    revalidatePath('/blog')
    revalidatePath(`/blog/${article.slug}`)
    revalidatePath('/sitemap.xml')
    return json({ ok: true })
  } catch {
    return json({ ok: false, message: 'Unable to delete article' }, 500)
  }
}
