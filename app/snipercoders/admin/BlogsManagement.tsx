'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  ArrowDown, ArrowUp, Bold, CalendarClock, Check, ChevronLeft, ChevronRight,
  Code2, Eye, Heading1, Heading2, Heading3, ImagePlus, Italic, Link2,
  List, ListOrdered, LogOut, Plus, Quote, Save, Search, Table2, Trash2,
  Upload, X,
} from 'lucide-react'
import type { BlogArticle, BlogStatus } from '@/lib/blog-types'
import { isCloudinaryImageUrl, slugify } from '@/lib/blog-types'

type Stats = { totalArticles: number; publishedArticles: number; draftArticles: number; scheduledArticles: number }
type BlogListResponse = { articles: BlogArticle[]; total: number; pageCount: number; stats: Stats; categories: string[]; recentlyUpdated: Array<{ _id: string; title: string; status: BlogStatus; updatedAt: string }> }

const blankStats: Stats = { totalArticles: 0, publishedArticles: 0, draftArticles: 0, scheduledArticles: 0 }
const textInput = 'min-h-11 w-full rounded-xl border border-white/10 bg-[#070b13] px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-300'
const textArea = `${textInput} min-h-24 resize-y`
const pageSize = 10

function emptyArticle(): BlogArticle {
  const now = new Date().toISOString()
  return {
    title: '', slug: '', excerpt: '', content: '', featuredImage: '', imageAlt: '', author: 'SniperCoders',
    category: '', tags: [], seoTitle: '', metaDescription: '', focusKeyword: '', secondaryKeywords: [],
    canonicalUrl: '', ogTitle: '', ogDescription: '', ogImage: '', status: 'Draft', publishedAt: null,
    scheduledAt: null, createdAt: now, updatedAt: now,
  }
}

function localDateTime(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

function StatusBadge({ status }: { status: BlogStatus }) {
  const styles: Record<BlogStatus, string> = {
    Draft: 'border-slate-400/20 bg-slate-400/10 text-slate-300',
    Published: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200',
    Scheduled: 'border-amber-300/20 bg-amber-300/10 text-amber-100',
    Archived: 'border-violet-300/20 bg-violet-300/10 text-violet-200',
  }
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{status}</span>
}

function Field({ label, value, onChange, placeholder, help, maxLength, type = 'text' }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string; help?: string; maxLength?: number; type?: string
}) {
  return <label className="block"><span className="mb-2 block text-sm font-medium text-slate-200">{label}</span><input type={type} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={textInput} />{help && <span className="mt-1.5 block text-xs text-slate-500">{help}</span>}</label>
}

function TextAreaField({ label, value, onChange, placeholder, rows = 4, maxLength }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string; rows?: number; maxLength?: number
}) {
  return <label className="block"><span className="mb-2 block text-sm font-medium text-slate-200">{label}</span><textarea rows={rows} maxLength={maxLength} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={textArea} /></label>
}

function RichTextEditor({ value, onChange, onUpload }: { value: string; onChange: (html: string) => void; onUpload: (file: File) => Promise<string | null> }) {
  const editorRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  useEffect(() => { if (editorRef.current && editorRef.current.innerHTML !== value) editorRef.current.innerHTML = value }, [value])

  const command = (name: string, arg?: string) => {
    editorRef.current?.focus()
    document.execCommand(name, false, arg)
    if (editorRef.current) onChange(editorRef.current.innerHTML)
  }
  const addLink = () => {
    const url = window.prompt('Enter the link URL (https://…)')
    if (url) command('createLink', url)
  }
  const addCode = () => {
    const code = window.prompt('Paste a short code example')
    if (code !== null && editorRef.current) {
      editorRef.current.focus()
      const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      document.execCommand('insertHTML', false, `<pre><code>${escaped}</code></pre><p><br></p>`)
      onChange(editorRef.current.innerHTML)
    }
  }
  const addTable = () => {
    if (!editorRef.current) return
    editorRef.current.focus()
    document.execCommand('insertHTML', false, '<table><thead><tr><th>Heading 1</th><th>Heading 2</th></tr></thead><tbody><tr><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td></tr></tbody></table><p><br></p>')
    onChange(editorRef.current.innerHTML)
  }
  const addImage = async (file?: File) => {
    if (!file || !editorRef.current) return
    setUploading(true)
    const url = await onUpload(file)
    setUploading(false)
    if (!url || !editorRef.current) return
    const alt = window.prompt('Describe this image for accessibility and search', file.name.replace(/\.[^.]+$/, '')) ?? ''
    const caption = window.prompt('Optional image caption', '') ?? ''
    const safe = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    editorRef.current.focus()
    document.execCommand('insertHTML', false, `<figure><img src="${safe(url)}" alt="${safe(alt)}">${caption ? `<figcaption>${safe(caption)}</figcaption>` : ''}</figure><p><br></p>`)
    onChange(editorRef.current.innerHTML)
  }

  const tools: Array<{ label: string; icon: typeof Bold; action: () => void }> = [
    { label: 'Heading 1', icon: Heading1, action: () => command('formatBlock', '<h1>') },
    { label: 'Heading 2', icon: Heading2, action: () => command('formatBlock', '<h2>') },
    { label: 'Heading 3', icon: Heading3, action: () => command('formatBlock', '<h3>') },
    { label: 'Paragraph', icon: List, action: () => command('formatBlock', '<p>') },
    { label: 'Bold', icon: Bold, action: () => command('bold') },
    { label: 'Italic', icon: Italic, action: () => command('italic') },
    { label: 'Bulleted list', icon: List, action: () => command('insertUnorderedList') },
    { label: 'Numbered list', icon: ListOrdered, action: () => command('insertOrderedList') },
    { label: 'Quote', icon: Quote, action: () => command('formatBlock', '<blockquote>') },
    { label: 'Link', icon: Link2, action: addLink },
    { label: 'Table', icon: Table2, action: addTable },
    { label: 'Code block', icon: Code2, action: addCode },
  ]

  return <div className="overflow-hidden rounded-xl border border-white/10 bg-[#070b13] focus-within:border-cyan-300/60">
    <div className="flex flex-wrap gap-1 border-b border-white/10 p-2" aria-label="Article formatting tools">
      {tools.map(({ label, icon: Icon, action }) => <button key={label} type="button" title={label} aria-label={label} onMouseDown={(event) => event.preventDefault()} onClick={action} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-cyan-200"><Icon className="h-4 w-4" /></button>)}
      <button type="button" title="Upload image" aria-label="Upload image" onMouseDown={(event) => event.preventDefault()} onClick={() => fileRef.current?.click()} disabled={uploading} className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs text-slate-300 hover:bg-white/10 disabled:opacity-50"><ImagePlus className="h-4 w-4" />{uploading ? 'Uploading…' : 'Image'}</button>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void addImage(file); event.currentTarget.value = '' }} />
    </div>
    <div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-label="Article content" aria-multiline="true" onInput={(event) => onChange(event.currentTarget.innerHTML)} className="article-editor min-h-[420px] px-5 py-4 text-base leading-8 text-slate-200 outline-none" data-placeholder="Write your article here. Select text to format it…" />
    <div className="border-t border-white/10 px-4 py-2 text-xs text-slate-500">Use the toolbar to format text, add images, tables, links, and code. Text is cleaned before it is saved.</div>
  </div>
}

export default function BlogsManagement({ onBack }: { onBack: () => void }) {
  const [data, setData] = useState<BlogListResponse>({ articles: [], total: 0, pageCount: 1, stats: blankStats, categories: [], recentlyUpdated: [] })
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<BlogArticle | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [sort, setSort] = useState('updatedAt')
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [scheduledLocal, setScheduledLocal] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: String(pageSize), sort, direction })
    if (search.trim()) params.set('q', search.trim())
    if (statusFilter) params.set('status', statusFilter)
    if (categoryFilter) params.set('category', categoryFilter)
    try {
      const response = await fetch(`/api/admin/blogs?${params}`, { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to load blog articles')
      setData(result as BlogListResponse)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load blog articles')
    } finally { setLoading(false) }
  }, [page, sort, direction, search, statusFilter, categoryFilter])

  useEffect(() => { void load() }, [load])

  const openEditor = (article?: BlogArticle) => {
    const next = article ? { ...article } : emptyArticle()
    setEditing(next)
    setScheduledLocal(localDateTime(next.scheduledAt))
    setError('')
    setMessage('')
  }

  const setField = <K extends keyof BlogArticle>(key: K, value: BlogArticle[K]) => {
    setEditing((current) => current ? { ...current, [key]: value } : current)
  }

  const uploadImage = async (file: File) => {
    setError('')
    const form = new FormData()
    form.set('file', file)
    try {
      const response = await fetch('/api/admin/blogs/upload', { method: 'POST', body: form })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Image upload failed')
      return result.url as string
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Image upload failed')
      return null
    }
  }

  const saveArticle = async (status: BlogStatus, openPreview = false) => {
    if (!editing) return null
    setSaving(true)
    setError('')
    setMessage('')
    const bodyArticle = {
      ...editing,
      status,
      scheduledAt: status === 'Scheduled' && scheduledLocal ? new Date(scheduledLocal).toISOString() : null,
      tags: typeof editing.tags === 'string' ? (editing.tags as unknown as string).split(',') : editing.tags,
      secondaryKeywords: typeof editing.secondaryKeywords === 'string' ? (editing.secondaryKeywords as unknown as string).split(',') : editing.secondaryKeywords,
    }
    try {
      const response = await fetch(editing._id ? `/api/admin/blogs/${editing._id}` : '/api/admin/blogs', {
        method: editing._id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ article: bodyArticle }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to save article')
      const id = editing._id || result.id
      setEditing((current) => current ? { ...current, _id: id, status, scheduledAt: bodyArticle.scheduledAt, updatedAt: new Date().toISOString() } : current)
      setMessage(status === 'Published' ? 'Article published.' : status === 'Scheduled' ? 'Article scheduled.' : status === 'Archived' ? 'Article archived.' : 'Draft saved.')
      await load()
      if (openPreview && id) {
        const previewWindow = window.open('about:blank', '_blank', 'noopener,noreferrer')
        if (previewWindow) previewWindow.location.href = `/snipercoders/admin/blog-preview/${id}`
      }
      return id as string
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save article')
      return null
    } finally { setSaving(false) }
  }

  const deleteArticle = async (article: BlogArticle) => {
    if (!article._id || !window.confirm(`Delete “${article.title}” permanently?`)) return
    const response = await fetch(`/api/admin/blogs/${article._id}`, { method: 'DELETE' })
    const result = await response.json()
    if (!response.ok) { setError(result.message || 'Unable to delete article'); return }
    if (editing?._id === article._id) setEditing(null)
    setMessage('Article deleted.')
    await load()
  }

  const logout = async () => { await fetch('/api/admin/logout', { method: 'POST' }); window.location.reload() }
  const setSortBy = (field: string) => { if (sort === field) setDirection((current) => current === 'asc' ? 'desc' : 'asc'); else { setSort(field); setDirection('desc') } setPage(1) }

  if (editing) {
    const seoTitle = editing.seoTitle || editing.title || 'Article title'
    const description = editing.metaDescription || editing.excerpt || 'Your search description preview will appear here.'
    const previewSlug = editing.slug || slugify(editing.title) || 'article-url'
    return <div className="min-h-screen bg-[#05070d] px-4 py-7 text-white sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><button onClick={() => setEditing(null)} className="mb-3 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-200"><ChevronLeft className="h-4 w-4" />Back to articles</button><h1 className="text-3xl font-semibold">{editing._id ? 'Edit article' : 'New article'}</h1><p className="mt-2 text-sm text-slate-400">Write, preview, and publish content for the SniperCoders blog.</p></div><div className="flex flex-wrap gap-2"><button onClick={() => void saveArticle(editing._id ? editing.status : 'Draft', true)} disabled={saving} className="action-secondary"><Eye className="h-4 w-4" />Preview</button><button onClick={() => void saveArticle('Draft')} disabled={saving} className="action-secondary"><Save className="h-4 w-4" />Save draft</button><button onClick={() => void saveArticle('Published')} disabled={saving} className="action-primary"><Check className="h-4 w-4" />Publish</button></div></div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-300/20 bg-red-300/10 px-4 py-3 text-sm text-red-100">{error}</div>}{message && <div role="status" className="mb-4 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">{message}</div>}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <section className="form-panel"><h2 className="panel-title">Basic information</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Article title" value={editing.title} onChange={(value) => { setField('title', value); if (!editing._id && (!editing.slug || editing.slug === slugify(editing.title))) setField('slug', slugify(value)) }} placeholder="A clear, useful article title" maxLength={180} /></div>
            <Field label="URL slug" value={editing.slug} onChange={(value) => setField('slug', slugify(value))} placeholder="article-url-slug" help="Lowercase letters, numbers, and hyphens." />
            <Field label="Author name" value={editing.author} onChange={(value) => setField('author', value)} placeholder="SniperCoders" maxLength={120} />
            <Field label="Category" value={editing.category} onChange={(value) => setField('category', value)} placeholder="Digital Marketing" maxLength={80} />
            <Field label="Tags" value={editing.tags.join(', ')} onChange={(value) => setField('tags', value.split(',').map((tag) => tag.trim()).filter(Boolean))} placeholder="SEO, social media, growth" help="Separate tags with commas." />
            <div className="sm:col-span-2"><TextAreaField label="Short description / excerpt" value={editing.excerpt} onChange={(value) => setField('excerpt', value)} placeholder="Summarize what readers will learn…" rows={3} maxLength={500} /></div>
          </div></section>

          <section className="form-panel"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="panel-title">Article content</h2><span className="text-xs text-slate-500">Accessible rich-text controls</span></div><div className="mt-4"><RichTextEditor value={editing.content} onChange={(value) => setField('content', value)} onUpload={uploadImage} /></div></section>

          <section className="form-panel"><h2 className="panel-title">Featured image</h2><div className="mt-4 grid gap-4 md:grid-cols-[220px_1fr]">{editing.featuredImage ? <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-slate-900"><Image src={editing.featuredImage} alt={editing.imageAlt || 'Featured image preview'} fill sizes="220px" className="object-cover" unoptimized={!isCloudinaryImageUrl(editing.featuredImage)} /><button type="button" onClick={() => { setField('featuredImage', ''); setField('imageAlt', '') }} aria-label="Remove featured image" className="absolute right-2 top-2 rounded-full bg-black/70 p-2"><X className="h-4 w-4" /></button></div> : <button type="button" onClick={() => document.getElementById('blog-featured-image')?.click()} className="flex aspect-video flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[.02] text-sm text-slate-400 hover:border-cyan-300/50"><Upload className="h-5 w-5" />Upload featured image</button>}<div className="space-y-4"><input id="blog-featured-image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={async (event) => { const file = event.target.files?.[0]; if (file) { const url = await uploadImage(file); if (url) setField('featuredImage', url) } event.currentTarget.value = '' }} /><Field label="Image URL" value={editing.featuredImage} onChange={(value) => setField('featuredImage', value)} placeholder="Upload an image or paste a URL" /><Field label="Image alt text" value={editing.imageAlt} onChange={(value) => setField('imageAlt', value)} placeholder="Describe the image for screen readers" maxLength={250} /></div></div></section>

          <section className="form-panel"><h2 className="panel-title">Search engine settings</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="SEO title" value={editing.seoTitle} onChange={(value) => setField('seoTitle', value)} placeholder="Defaults to article title" maxLength={180} /><Field label="Focus keyword" value={editing.focusKeyword} onChange={(value) => setField('focusKeyword', value)} placeholder="Primary search term" maxLength={100} /><div className="sm:col-span-2"><TextAreaField label="Meta description" value={editing.metaDescription} onChange={(value) => setField('metaDescription', value)} placeholder="Defaults to the excerpt" rows={3} maxLength={320} /></div><Field label="Secondary keywords" value={editing.secondaryKeywords.join(', ')} onChange={(value) => setField('secondaryKeywords', value.split(',').map((keyword) => keyword.trim()).filter(Boolean))} placeholder="Related terms, separated by commas" /><Field label="Canonical URL" value={editing.canonicalUrl} onChange={(value) => setField('canonicalUrl', value)} placeholder={`https://www.snipercoders.in/blog/${previewSlug}`} help="Leave blank to use the article URL." /><Field label="Open Graph title" value={editing.ogTitle} onChange={(value) => setField('ogTitle', value)} placeholder="Defaults to SEO title" maxLength={180} /><Field label="Open Graph image URL" value={editing.ogImage} onChange={(value) => setField('ogImage', value)} placeholder="Defaults to featured image" /><div className="sm:col-span-2"><TextAreaField label="Open Graph description" value={editing.ogDescription} onChange={(value) => setField('ogDescription', value)} placeholder="Defaults to meta description" rows={2} maxLength={320} /></div></div></section>
        </div>

        <aside className="space-y-5 xl:sticky xl:top-6">
          <section className="form-panel"><h2 className="panel-title">Google search preview</h2><div className="mt-4 rounded-xl bg-white p-4 text-slate-900"><p className="truncate text-sm text-emerald-800">www.snipercoders.in › blog › {previewSlug}</p><h3 className="mt-1 line-clamp-2 text-lg leading-snug text-blue-800">{seoTitle}</h3><p className="mt-1 line-clamp-3 text-sm leading-5 text-slate-700">{description}</p></div><p className="mt-3 text-xs text-slate-500">Search engines may choose different snippets.</p></section>
          <section className="form-panel"><h2 className="panel-title">Publishing</h2><div className="mt-4 space-y-4"><div><p className="mb-2 text-sm text-slate-300">Current status</p><StatusBadge status={editing.status} /></div><label className="block"><span className="mb-2 block text-sm text-slate-300">Schedule date and time</span><input type="datetime-local" value={scheduledLocal} min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)} onChange={(event) => setScheduledLocal(event.target.value)} className={textInput} /><span className="mt-1 block text-xs text-slate-500">Times use your local timezone. Scheduled posts publish within about one minute.</span></label><button onClick={() => void saveArticle('Scheduled')} disabled={saving || !scheduledLocal} className="action-secondary w-full"><CalendarClock className="h-4 w-4" />Schedule article</button><button onClick={() => void saveArticle('Archived')} disabled={saving} className="action-secondary w-full">Archive article</button>{editing._id && <p className="text-xs text-slate-500">Last updated {formatDate(editing.updatedAt)}</p>}</div></section>
          {editing._id && <section className="form-panel"><h2 className="panel-title">Article link</h2><a href={editing.status === 'Published' ? `/blog/${editing.slug}` : `/snipercoders/admin/blog-preview/${editing._id}`} target="_blank" rel="noopener noreferrer" className="mt-3 block break-all text-sm text-cyan-300 hover:text-cyan-100">{editing.status === 'Published' ? `/blog/${editing.slug}` : 'Open private preview'} <Eye className="ml-1 inline h-3.5 w-3.5" /></a></section>}
        </aside>
      </div>
    </div></div>
  }

  return <div className="min-h-screen bg-[#05070d] px-4 py-7 text-white sm:px-6 lg:px-8"><div className="mx-auto max-w-[96rem]">
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><button onClick={onBack} className="mb-3 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-200"><ChevronLeft className="h-4 w-4" />Back to leads</button><p className="text-xs font-semibold uppercase tracking-[.25em] text-cyan-300">Content management</p><h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Blogs / Articles</h1><p className="mt-2 text-slate-400">Create, schedule, and optimize public articles.</p></div><div className="flex gap-2"><button onClick={() => void logout()} className="action-secondary"><LogOut className="h-4 w-4" />Logout</button><button onClick={() => openEditor()} className="action-primary"><Plus className="h-4 w-4" />New article</button></div></header>
    {error && <div role="alert" className="mb-4 rounded-xl border border-red-300/20 bg-red-300/10 px-4 py-3 text-sm text-red-100">{error}<button onClick={() => setError('')} className="float-right" aria-label="Dismiss error"><X className="h-4 w-4" /></button></div>}{message && <div role="status" className="mb-4 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">{message}</div>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total articles" value={data.stats.totalArticles} /><Stat label="Published" value={data.stats.publishedArticles} /><Stat label="Drafts" value={data.stats.draftArticles} /><Stat label="Scheduled" value={data.stats.scheduledArticles} /></div>
    <section className="form-panel mt-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="panel-title">Recently updated</h2><button onClick={() => void load()} className="text-sm text-cyan-300 hover:text-cyan-100">Refresh</button></div>{data.recentlyUpdated.length ? <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">{data.recentlyUpdated.map((article) => <button key={article._id} onClick={() => { const found = data.articles.find((item) => item._id === article._id); if (found) openEditor(found); else void fetch(`/api/admin/blogs/${article._id}`).then((response) => response.json()).then((value) => openEditor(value.article)) }} className="rounded-xl border border-white/10 bg-white/[.025] p-3 text-left hover:border-cyan-300/30"><span className="block truncate text-sm font-medium">{article.title}</span><span className="mt-2 flex items-center justify-between gap-2"><StatusBadge status={article.status} /><span className="text-[11px] text-slate-500">{formatDate(article.updatedAt)}</span></span></button>)}</div> : <p className="text-sm text-slate-500">No articles yet.</p>}</section>

    <section className="form-panel mt-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="panel-title">All articles <span className="ml-1 text-sm font-normal text-slate-500">({data.total})</span></h2><a href="/blog" target="_blank" rel="noopener noreferrer" className="text-sm text-cyan-300 hover:text-cyan-100">View public blog <Eye className="ml-1 inline h-4 w-4" /></a></div>
      <div className="mb-4 grid gap-3 md:grid-cols-[minmax(220px,1fr)_200px_220px]"><label className="relative"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search title, excerpt, or tag" className={`${textInput} pl-10`} /></label><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }} className={textInput}><option value="">All statuses</option>{['Draft', 'Published', 'Scheduled', 'Archived'].map((status) => <option key={status}>{status}</option>)}</select><select value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1) }} className={textInput}><option value="">All categories</option>{data.categories.map((category) => <option key={category}>{category}</option>)}</select></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-sm"><thead className="text-xs uppercase tracking-wider text-slate-500"><tr className="border-b border-white/10"><SortHead label="Article" field="title" current={sort} direction={direction} onSort={setSortBy} /><th className="px-3 py-3">Featured image</th><SortHead label="Category" field="category" current={sort} direction={direction} onSort={setSortBy} /><SortHead label="Author" field="author" current={sort} direction={direction} onSort={setSortBy} /><SortHead label="Publication date" field="publishedAt" current={sort} direction={direction} onSort={setSortBy} /><th className="px-3 py-3">Status</th><SortHead label="Last updated" field="updatedAt" current={sort} direction={direction} onSort={setSortBy} /><th className="px-3 py-3">Actions</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-500">Loading articles…</td></tr> : data.articles.length === 0 ? <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-500">No articles match these filters.</td></tr> : data.articles.map((article) => <tr key={article._id} className="border-b border-white/5 align-middle text-slate-300 hover:bg-white/[.025]"><td className="max-w-64 px-3 py-3"><button onClick={() => openEditor(article)} className="line-clamp-2 text-left font-semibold text-white hover:text-cyan-200">{article.title}</button><span className="mt-1 block truncate text-xs text-slate-500">/blog/{article.slug}</span></td><td className="px-3 py-3">{article.featuredImage ? <div className="relative h-12 w-20 overflow-hidden rounded-lg bg-slate-900"><Image src={article.featuredImage} alt={article.imageAlt || article.title} fill sizes="80px" className="object-cover" unoptimized /></div> : <span className="text-slate-600">No image</span>}</td><td className="px-3 py-3">{article.category || '—'}</td><td className="px-3 py-3">{article.author}</td><td className="px-3 py-3">{formatDate(article.publishedAt || article.scheduledAt)}</td><td className="px-3 py-3"><StatusBadge status={article.status} /></td><td className="px-3 py-3">{formatDate(article.updatedAt)}</td><td className="px-3 py-3"><div className="flex flex-wrap gap-1.5"><button onClick={() => openEditor(article)} className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs hover:border-cyan-300/40">Edit</button><a href={article.status === 'Published' ? `/blog/${article.slug}` : `/snipercoders/admin/blog-preview/${article._id}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs hover:border-cyan-300/40">Preview</a>{article.status !== 'Published' && <button onClick={() => { setEditing(article); void saveExisting(article, 'Published') }} className="rounded-lg border border-emerald-300/20 px-2.5 py-1.5 text-xs text-emerald-200">Publish</button>}{article.status === 'Published' && <button onClick={() => void saveExisting(article, 'Draft')} className="rounded-lg border border-amber-300/20 px-2.5 py-1.5 text-xs text-amber-100">Unpublish</button>}<button onClick={() => void deleteArticle(article)} aria-label={`Delete ${article.title}`} className="rounded-lg border border-red-300/20 px-2 py-1.5 text-red-200 hover:bg-red-300/10"><Trash2 className="h-3.5 w-3.5" /></button></div></td></tr>)}
      </tbody></table></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400"><span>Page {page} of {data.pageCount}</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="page-button"><ChevronLeft className="h-4 w-4" />Previous</button><button disabled={page >= data.pageCount} onClick={() => setPage((value) => Math.min(data.pageCount, value + 1))} className="page-button">Next<ChevronRight className="h-4 w-4" /></button></div></div>
    </section>
  </div></div>

  async function saveExisting(article: BlogArticle, status: BlogStatus) {
    if (!article._id) return
    const response = await fetch(`/api/admin/blogs/${article._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ article: { ...article, status, scheduledAt: null } }) })
    const result = await response.json()
    if (!response.ok) setError(result.message || 'Unable to update article')
    else { setMessage(status === 'Published' ? 'Article published.' : 'Article unpublished and saved as a draft.'); await load() }
  }
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-3xl font-semibold text-white">{value}</p></div>
}

function SortHead({ label, field, current, direction, onSort }: { label: string; field: string; current: string; direction: 'asc' | 'desc'; onSort: (field: string) => void }) {
  const Icon = current === field ? direction === 'asc' ? ArrowUp : ArrowDown : null
  return <th className="px-3 py-3"><button onClick={() => onSort(field)} className="inline-flex items-center gap-1.5 hover:text-cyan-200">{label}{Icon && <Icon className="h-3 w-3" />}</button></th>
}
