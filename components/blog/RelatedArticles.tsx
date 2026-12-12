import Link from 'next/link'
import { getPublishedBlogArticles } from '@/lib/blog-read'
import type { BlogArticle } from '@/lib/blog-types'

function includesPhrase(value: string, phrase: string) {
  return value.toLocaleLowerCase().includes(phrase.toLocaleLowerCase())
}

function relevance(article: BlogArticle, terms: string[]) {
  const title = article.title
  const excerpt = article.excerpt
  const metadata = [article.category, article.focusKeyword, ...article.tags].join(' ')
  return terms.reduce((score, term) => {
    if (includesPhrase(title, term)) return score + 5
    if (includesPhrase(metadata, term)) return score + 3
    if (includesPhrase(excerpt, term)) return score + 2
    return score
  }, 0)
}

export default async function RelatedArticles({ heading, terms }: { heading: string; terms: string[] }) {
  let articles: BlogArticle[]
  try {
    articles = await getPublishedBlogArticles(200)
  } catch (error) {
    console.error('Unable to load related blog articles', error)
    return null
  }

  const related = articles
    .map((article) => ({ article, score: relevance(article, terms) }))
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score || (b.article.publishedAt || '').localeCompare(a.article.publishedAt || ''))
    .slice(0, 3)

  if (related.length === 0) return null

  return (
    <section aria-labelledby="related-blog-heading" className="border-y border-white/10 bg-white/[0.03] px-4 py-16 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">Learn more</p>
        <h2 id="related-blog-heading" className="mt-3 text-3xl font-semibold">{heading}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {related.map(({ article }) => (
            <article key={article._id || article.slug} className="rounded-2xl border border-white/10 bg-[#070b13] p-5">
              <h3 className="font-semibold text-white"><Link href={`/blog/${article.slug}`} className="hover:text-cyan-200">{article.title}</Link></h3>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">{article.excerpt}</p>
              <Link href={`/blog/${article.slug}`} className="mt-4 inline-flex text-sm font-medium text-cyan-200 hover:text-white">Read article <span aria-hidden="true" className="ml-1">→</span></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
