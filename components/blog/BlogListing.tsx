'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock3, Search } from 'lucide-react'
import type { BlogArticle } from '@/lib/blog-types'
import { isCloudinaryImageUrl, readingTime } from '@/lib/blog-types'

const pageSize = 9

function date(value: string | null) {
  return value ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)) : ''
}

export default function BlogListing({ articles, initialCategory = '', loadError = false }: { articles: BlogArticle[]; initialCategory?: string; loadError?: boolean }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(initialCategory)
  const [page, setPage] = useState(1)
  const categories = useMemo(() => Array.from(new Set(articles.map((item) => item.category))).sort(), [articles])
  const matching = useMemo(() => {
    const query = search.trim().toLowerCase()
    return articles.filter((item) => (!category || item.category === category) && (!query || [item.title, item.excerpt, item.category, item.tags.join(' ')].join(' ').toLowerCase().includes(query)))
  }, [articles, category, search])
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize))
  const visible = matching.slice((page - 1) * pageSize, page * pageSize)
  const featured = articles[0]
  const setFilter = (nextCategory: string) => { setCategory(nextCategory); setPage(1) }
  const setQuery = (value: string) => { setSearch(value); setPage(1) }

  return (
    <div className="min-h-screen bg-[#05070d] px-4 pb-24 pt-28 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[.28em] text-cyan-300">SniperCoders Journal</p>
          <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">Ideas for growing online</h1>
          <p className="mt-5 text-base leading-8 text-slate-300 sm:text-lg">Practical insights on digital marketing, content, websites, and technology for growing businesses.</p>
        </header>

        {featured && <Link href={`/blog/${featured.slug}`} className="group mt-12 grid overflow-hidden rounded-3xl border border-white/10 bg-white/[.04] transition hover:border-cyan-300/40 md:grid-cols-2">
          <div className="relative min-h-64 bg-slate-900 sm:min-h-80">{featured.featuredImage ? <Image src={featured.featuredImage} alt={featured.imageAlt || featured.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.02]" unoptimized={!isCloudinaryImageUrl(featured.featuredImage)} /> : <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(34,211,238,.2),transparent_40%),linear-gradient(135deg,#0e1725,#05070d)]" />}</div>
          <div className="flex flex-col justify-center p-7 sm:p-10"><p className="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">Latest article · {featured.category}</p><h2 className="mt-4 text-3xl font-semibold sm:text-4xl">{featured.title}</h2><p className="mt-4 leading-7 text-slate-300">{featured.excerpt}</p><div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-400"><span>{date(featured.publishedAt)}</span><span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" />{readingTime(featured.content)} min read</span></div><span className="mt-7 inline-flex items-center gap-2 font-semibold text-cyan-300">Read article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span></div>
        </Link>}

        <section className="mt-14" aria-label="Browse articles">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-2xl font-semibold">All articles <span className="text-base font-normal text-slate-500">({matching.length})</span></h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative block"><span className="sr-only">Search articles</span><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => setQuery(event.target.value)} placeholder="Search articles" className="min-h-11 w-full rounded-full border border-white/10 bg-white/[.04] pl-11 pr-4 text-sm text-white outline-none focus:border-cyan-300 sm:w-64" /></label>
              <label><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setFilter(event.target.value)} className="min-h-11 w-full rounded-full border border-white/10 bg-[#0b1220] px-4 text-sm text-white outline-none focus:border-cyan-300 sm:w-52"><option value="">All categories</option>{categories.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
            </div>
          </div>

          {visible.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((article) => <article key={article.slug} className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[.035] transition hover:-translate-y-1 hover:border-cyan-300/35">
            <Link href={`/blog/${article.slug}`} className="block">
              <div className="relative aspect-[16/9] bg-slate-900">{article.featuredImage ? <Image src={article.featuredImage} alt={article.imageAlt || article.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" unoptimized={!isCloudinaryImageUrl(article.featuredImage)} /> : <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(34,211,238,.2),transparent_40%),linear-gradient(135deg,#0e1725,#05070d)]" />}</div>
              <div className="p-5"><p className="text-xs font-semibold text-cyan-300">{article.category}</p><h3 className="mt-2 text-xl font-semibold leading-snug group-hover:text-cyan-100">{article.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{article.excerpt}</p><div className="mt-5 flex items-center justify-between gap-3 text-xs text-slate-500"><span>{date(article.publishedAt)}</span><span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{readingTime(article.content)} min</span></div></div>
            </Link>
          </article>)}</div> : <p role={loadError ? 'alert' : undefined} className="mt-8 rounded-2xl border border-white/10 p-8 text-center text-slate-400">{loadError ? 'Articles are temporarily unavailable. Please try again later.' : articles.length ? 'No articles match those filters.' : 'New articles are coming soon.'}</p>}

          {pageCount > 1 && <nav aria-label="Blog pages" className="mt-10 flex flex-wrap items-center justify-center gap-2"><button onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} className="page-button">Previous</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((value) => <button key={value} aria-current={page === value ? 'page' : undefined} onClick={() => setPage(value)} className={`page-button ${page === value ? 'border-cyan-300 bg-cyan-300 text-slate-950' : ''}`}>{value}</button>)}<button onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page === pageCount} className="page-button">Next</button></nav>}
        </section>
      </div>
    </div>
  )
}
