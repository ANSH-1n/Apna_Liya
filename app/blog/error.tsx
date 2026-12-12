'use client'

import Link from 'next/link'

export default function BlogError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-[50vh] bg-[#05070d] px-4 py-24 text-white">
      <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/[.035] p-8 text-center sm:p-12">
        <h1 className="text-3xl font-semibold">This article is temporarily unavailable</h1>
        <p className="mt-4 leading-7 text-slate-300">Please try again in a moment, or return to the blog.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="rounded-full bg-cyan-300 px-5 py-3 font-semibold text-slate-950">Try again</button>
          <Link href="/blog" className="rounded-full border border-white/15 px-5 py-3 font-semibold text-white">Visit the blog</Link>
        </div>
      </div>
    </div>
  )
}
