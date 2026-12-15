import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import ArticleView from '@/components/blog/ArticleView'
import Footer from '@/components/Footer'
import { canonicalUrl } from '@/lib/canonical'
import { getPublishedBlogArticle, getPublishedBlogArticles } from '@/lib/blog-read'
import type { BlogArticle } from '@/lib/blog-types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  try {
    const { article } = await getPublishedBlogArticle(slug)
    if (!article) return { title: 'Article Not Found | SniperCoders', robots: { index: false, follow: false } }
    const title = (article.seoTitle || article.title).replace(/(?:\s*\|\s*SniperCoders)+\s*$/i, '').trim()
    const description = article.metaDescription || article.excerpt
    const canonical = canonicalUrl(`/blog/${article.slug}`)
    const url = canonical
    const image = article.ogImage || article.featuredImage
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        type: 'article',
        title: article.ogTitle || title,
        description: article.ogDescription || description,
        url,
        siteName: 'SniperCoders',
        publishedTime: article.publishedAt ?? undefined,
        modifiedTime: article.updatedAt,
        authors: [article.author],
        images: image ? [{ url: image, alt: article.imageAlt || article.title }] : undefined,
      },
      twitter: {
        card: image ? 'summary_large_image' : 'summary',
        title: article.ogTitle || title,
        description: article.ogDescription || description,
        images: image ? [image] : undefined,
      },
    }
  } catch (error) {
    console.error('Unable to generate blog metadata', error)
    return { title: 'SniperCoders Blog', robots: { index: false, follow: false } }
  }
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params
  const result = await getPublishedBlogArticle(slug)
  if (result.redirectTo) permanentRedirect(`/blog/${result.redirectTo}`)
  if (!result.article) notFound()
  let articles: BlogArticle[] = []
  try { articles = await getPublishedBlogArticles(100) } catch { /* article remains readable if the related list is unavailable */ }
  return <>
    <ArticleView article={result.article} allArticles={articles} />
    <Footer />
  </>
}
