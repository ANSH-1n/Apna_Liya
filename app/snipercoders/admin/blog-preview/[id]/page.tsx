import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ArticleView from '@/components/blog/ArticleView'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getAdminPreviewArticle } from '@/lib/blog-read'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Private Article Preview | SniperCoders Admin',
  robots: { index: false, follow: false, noarchive: true },
}

export default async function AdminBlogPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) notFound()
  const { id } = await params
  const article = await getAdminPreviewArticle(id)
  if (!article) notFound()
  return <ArticleView article={article} preview />
}
