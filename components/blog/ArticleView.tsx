import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, ExternalLink, Share2 } from 'lucide-react'
import type { BlogArticle } from '@/lib/blog-types'
import { isCloudinaryImageUrl, readingTime } from '@/lib/blog-types'
import { getArticleHeadings } from '@/lib/blog-content'
import { CANONICAL_ORIGIN, canonicalUrl } from '@/lib/canonical'
import ArticleBody from './ArticleBody'

function formatDate(value: string | null) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value))
}

function shareUrl(article: BlogArticle) {
  return canonicalUrl(`/blog/${article.slug}`)
}

const serviceLinkOptions = [
  { href: '/services/digital-marketing', label: 'Explore social media marketing and digital growth services', terms: ['social media marketing', 'digital marketing', 'Instagram marketing', 'SEO', 'Meta Ads', 'Google Ads', 'content strategy'] },
  { href: '/services/web-development', label: 'Explore professional website development', terms: ['website development', 'web development', 'business website', 'landing page', 'eCommerce website'] },
  { href: '/pricing/video-editing', label: 'View video editing services and pricing', terms: ['video editing', 'Reels editing', 'YouTube Shorts', 'short-form video'] },
  { href: '/services/custom-software-development', label: 'Explore custom software development', terms: ['custom software', 'software development', 'business dashboard', 'workflow automation', 'API integration'] },
  { href: '/services/mobile-development', label: 'Explore mobile app development', terms: ['mobile app', 'app development', 'Android app', 'iOS app', 'app MVP'] },
]

function getRelevantServiceLinks(article: BlogArticle) {
  const text = [article.title, article.category, article.focusKeyword, ...article.tags].join(' ').toLocaleLowerCase()
  return serviceLinkOptions.filter((service) => service.terms.some((term) => text.includes(term.toLocaleLowerCase()))).slice(0, 3)
}

const stopWords = new Set(['about', 'after', 'also', 'because', 'before', 'being', 'could', 'from', 'have', 'into', 'more', 'other', 'should', 'that', 'their', 'there', 'these', 'they', 'this', 'through', 'under', 'using', 'what', 'when', 'where', 'which', 'with', 'your', 'will', 'would'])

function getRelatedArticles(article: BlogArticle, articles: BlogArticle[]) {
  const words = (value: string) => new Set(value.toLocaleLowerCase().match(/[a-z0-9]+/g)?.filter((word) => word.length > 3 && !stopWords.has(word)) ?? [])
  const sourceWords = words([article.title, article.excerpt, article.focusKeyword, ...article.tags].join(' '))
  return articles
    .filter((item) => item.slug !== article.slug)
    .map((item) => {
      const candidateWords = words([item.title, item.excerpt, item.focusKeyword, ...item.tags].join(' '))
      const overlap = [...sourceWords].filter((word) => candidateWords.has(word)).length
      const sharedTags = article.tags.filter((tag) => item.tags.some((other) => other.toLocaleLowerCase() === tag.toLocaleLowerCase())).length
      const sameCategory = article.category !== 'General' && item.category === article.category ? 2 : 0
      return { item, score: overlap + sharedTags * 3 + sameCategory }
    })
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score || (b.item.publishedAt || '').localeCompare(a.item.publishedAt || ''))
    .slice(0, 3)
    .map(({ item }) => item)
}

export function ArticleJsonLd({ article }: { article: BlogArticle }) {
  const author = article.author.trim().toLocaleLowerCase() === 'snipercoders'
    ? { '@type': 'Organization', name: 'SniperCoders', url: `${CANONICAL_ORIGIN}/` }
    : { '@type': 'Person', name: article.author }
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    image: article.ogImage || article.featuredImage || undefined,
    mainEntityOfPage: shareUrl(article),
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author,
    publisher: { '@type': 'Organization', name: 'SniperCoders', url: `${CANONICAL_ORIGIN}/` },
    articleSection: article.category,
    keywords: [article.focusKeyword, ...article.secondaryKeywords, ...article.tags].filter(Boolean).join(', '),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

export function ArticleBreadcrumbJsonLd({ article }: { article: BlogArticle }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl('/blog') },
      { '@type': 'ListItem', position: 3, name: article.title, item: shareUrl(article) },
    ],
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

export default function ArticleView({
  article,
  allArticles = [],
  preview = false,
}: {
  article: BlogArticle
  allArticles?: BlogArticle[]
  preview?: boolean
}) {
  const headings = getArticleHeadings(article.content)
  const currentIndex = allArticles.findIndex((item) => item.slug === article.slug)
  const related = getRelatedArticles(article, allArticles)
  const relatedServices = getRelevantServiceLinks(article)
  const previous = currentIndex >= 0 ? allArticles[currentIndex + 1] : undefined
  const next = currentIndex > 0 ? allArticles[currentIndex - 1] : undefined
  const url = shareUrl(article)
  const title = encodeURIComponent(article.title)
  const encodedUrl = encodeURIComponent(url)

  return (
    <div className="min-h-screen bg-[#05070d] px-4 pb-24 pt-28 text-white sm:px-6 lg:px-8">
      <article className="mx-auto max-w-5xl">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-slate-400">
          <Link href="/" className="hover:text-cyan-300">Home</Link><span aria-hidden="true">/</span>
          <Link href="/blog" className="hover:text-cyan-300">Blog</Link><span aria-hidden="true">/</span>
          <span className="max-w-[60vw] truncate text-slate-200" aria-current="page">{article.title}</span>
        </nav>

        {preview && <p className="mb-5 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">Private preview. This article is not publicly indexed.</p>}
        <header className="mx-auto max-w-4xl">
          <Link href={`/blog?category=${encodeURIComponent(article.category)}`} className="inline-flex rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200">{article.category}</Link>
          <h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">{article.title}</h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">{article.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-400">
            <span className="font-medium text-slate-200">By {article.author}</span>
            <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" />{formatDate(article.publishedAt)}</span>
            <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4" />{readingTime(article.content)} min read</span>
            {article.updatedAt !== article.publishedAt && <span>Updated {formatDate(article.updatedAt)}</span>}
          </div>
        </header>

        {article.featuredImage && (
          <div className="relative mx-auto mt-10 aspect-[16/8] max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900">
            <Image src={article.featuredImage} alt={article.imageAlt || article.title} fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" unoptimized={!isCloudinaryImageUrl(article.featuredImage)} />
          </div>
        )}

        {!preview && <><ArticleJsonLd article={article} /><ArticleBreadcrumbJsonLd article={article} /></>}
        <div className="mx-auto mt-12 grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_250px]">
          <ArticleBody html={article.content} slug={article.slug} />
          {headings.length > 0 && <aside className="order-first self-start rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:order-last lg:sticky lg:top-28">
            <h2 className="font-semibold text-white">In this article</h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-300">
              {headings.map((heading) => <li key={heading.id} className={heading.level === 3 ? 'pl-3' : ''}><a className="transition hover:text-cyan-300" href={`#${heading.id}`}>{heading.text}</a></li>)}
            </ol>
          </aside>}
        </div>

        {!preview && relatedServices.length > 0 && <section aria-labelledby="related-services-heading" className="mx-auto mt-12 max-w-4xl rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8"><h2 id="related-services-heading" className="text-xl font-semibold">Explore related services</h2><div className="mt-4 flex flex-wrap gap-3">{relatedServices.map((service) => <Link key={service.href} href={service.href} className="rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-cyan-100 transition hover:border-cyan-200/50 hover:bg-white/[0.04]">{service.label}<span aria-hidden="true" className="ml-2">→</span></Link>)}</div></section>}

        <div className="mx-auto mt-12 flex max-w-4xl flex-wrap items-center gap-3 border-t border-white/10 pt-6">
          <span className="mr-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-300"><Share2 className="h-4 w-4" />Share</span>
          <a className="share-link" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noopener noreferrer">LinkedIn <ExternalLink className="h-3.5 w-3.5" /></a>
          <a className="share-link" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer">Facebook <ExternalLink className="h-3.5 w-3.5" /></a>
          <a className="share-link" href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${title}`} target="_blank" rel="noopener noreferrer">X <ExternalLink className="h-3.5 w-3.5" /></a>
          <a className="share-link" href={`https://wa.me/?text=${title}%20${encodedUrl}`} target="_blank" rel="noopener noreferrer">WhatsApp <ExternalLink className="h-3.5 w-3.5" /></a>
        </div>

        {article.tags.length > 0 && <div className="mx-auto mt-6 flex max-w-4xl flex-wrap gap-2">{article.tags.map((tag) => <span key={tag} className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">#{tag}</span>)}</div>}

        {!preview && <>
          {related.length > 0 && <section className="mx-auto mt-16 max-w-5xl"><h2 className="text-2xl font-semibold">Related articles</h2><div className="mt-5 grid gap-4 md:grid-cols-3">{related.map((item) => <Link key={item.slug} href={`/blog/${item.slug}`} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-cyan-300/40"><p className="text-xs text-cyan-300">{item.category}</p><h3 className="mt-2 font-semibold">{item.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">{item.excerpt}</p></Link>)}</div></section>}
          {(previous || next) && <nav aria-label="Article navigation" className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2">{previous ? <Link href={`/blog/${previous.slug}`} className="rounded-2xl border border-white/10 p-5 hover:border-cyan-300/40"><span className="inline-flex items-center gap-2 text-xs text-slate-400"><ArrowLeft className="h-3.5 w-3.5" />Previous article</span><span className="mt-2 block font-semibold">{previous.title}</span></Link> : <span />}{next && <Link href={`/blog/${next.slug}`} className="rounded-2xl border border-white/10 p-5 text-right hover:border-cyan-300/40"><span className="inline-flex items-center gap-2 text-xs text-slate-400">Next article<ArrowRight className="h-3.5 w-3.5" /></span><span className="mt-2 block font-semibold">{next.title}</span></Link>}</nav>}
          <section className="mx-auto mt-16 max-w-5xl rounded-3xl border border-cyan-300/20 bg-[linear-gradient(135deg,rgba(14,165,233,.18),rgba(15,23,42,.94)_55%,rgba(236,72,153,.12))] p-8 sm:p-10"><p className="text-xs font-semibold uppercase tracking-[.2em] text-cyan-200">Need help with your next step?</p><h2 className="mt-3 text-3xl font-semibold">Let&apos;s grow your business online.</h2><p className="mt-3 max-w-2xl leading-7 text-slate-300">Talk with SniperCoders about a practical digital strategy for your business.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/contact" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950">Contact SniperCoders</Link><Link href="/services/digital-marketing" className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold">Explore digital marketing</Link></div></section>
        </>}
      </article>
    </div>
  )
}
