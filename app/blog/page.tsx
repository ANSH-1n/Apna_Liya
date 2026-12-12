import type { Metadata } from 'next'
import BlogListing from '@/components/blog/BlogListing'
import Footer from '@/components/Footer'
import { getPublishedBlogArticles } from '@/lib/blog-read'
import type { BlogArticle } from '@/lib/blog-types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Digital Marketing, Content & Website Articles | SniperCoders Blog',
  description: 'Practical articles on digital marketing, content strategy, video editing, website growth, and technology for growing businesses.',
  alternates: { canonical: 'https://www.snipercoders.in/blog' },
  openGraph: {
    type: 'website',
    title: 'SniperCoders Blog | Ideas for Growing Online',
    description: 'Practical articles on digital marketing, content, websites, and technology.',
    url: 'https://www.snipercoders.in/blog',
    siteName: 'SniperCoders',
  },
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category = '' } = await searchParams
  let articles: BlogArticle[] = []
  let loadError = false
  try {
    articles = await getPublishedBlogArticles(500)
  } catch (error) {
    loadError = true
    console.error('Unable to load public blog articles', error)
  }
  return <>
    <BlogListing articles={articles} initialCategory={category} loadError={loadError} />
    <Footer />
  </>
}
