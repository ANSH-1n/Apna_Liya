import assert from 'node:assert/strict'
import { normalizeArticleInput, BlogInputError } from '../lib/blog-validation.ts'
import { sanitizeBlogHtml } from '../lib/blog-content.ts'
import { slugify } from '../lib/blog-types.ts'

const clean = sanitizeBlogHtml('<h2>Helpful guide</h2><p>Hello <strong>reader</strong>.</p><script>alert(1)</script><img src="https://example.com/image.jpg" onerror="alert(2)"><a href="javascript:alert(3)">unsafe link</a>')
assert.match(clean, /<h2>Helpful guide<\/h2>/)
assert.match(clean, /<strong>reader<\/strong>/)
assert.doesNotMatch(clean, /<script|onerror|javascript:/i)

assert.equal(slugify('  Social Media Marketing: 2026!  '), 'social-media-marketing-2026')

const draft = normalizeArticleInput({ title: 'A useful guide', excerpt: 'A short summary', content: '<p>Draft body</p>' })
assert.equal(draft.status, 'Draft')
assert.equal(draft.slug, 'a-useful-guide')
assert.equal(draft.canonicalUrl, 'https://www.snipercoders.in/blog/a-useful-guide')
assert.equal(draft.publishedAt, null)
assert.throws(() => normalizeArticleInput({ title: 'Wrong canonical', canonicalUrl: 'https://www.snipercoders.in/' }), BlogInputError)

const published = normalizeArticleInput({ title: 'Published guide', excerpt: 'Published summary', content: '<h2>Section</h2><p>Content</p>', status: 'Published' })
assert.equal(published.status, 'Published')
assert.ok(published.publishedAt instanceof Date)

const revised = normalizeArticleInput({ title: 'Revised guide', slug: 'revised-guide', excerpt: 'Updated summary', content: '<p>Updated content</p>', status: 'Published' }, {
  ...published,
  createdAt: new Date(),
  updatedAt: new Date(),
})
assert.equal(revised.publishedAt?.getTime(), published.publishedAt?.getTime())
assert.equal(revised.canonicalUrl, 'https://www.snipercoders.in/blog/revised-guide')

const legacyCanonical = normalizeArticleInput({
  title: published.title,
  slug: published.slug,
  excerpt: published.excerpt,
  content: published.content,
  status: 'Published',
  canonicalUrl: 'https://legacy.example/article',
}, { ...published, canonicalUrl: 'https://legacy.example/article' })
assert.equal(legacyCanonical.canonicalUrl, 'https://www.snipercoders.in/blog/published-guide')

const scheduledAt = new Date(Date.now() + 60_000).toISOString()
assert.equal(normalizeArticleInput({ title: 'Scheduled guide', excerpt: 'Scheduled summary', content: '<p>Scheduled content</p>', status: 'Scheduled', scheduledAt }).scheduledAt?.toISOString(), scheduledAt)
assert.throws(() => normalizeArticleInput({ title: 'Broken schedule', status: 'Scheduled', scheduledAt: new Date(Date.now() - 60_000).toISOString() }), BlogInputError)
assert.equal(normalizeArticleInput({ title: 'No slug', slug: 'bad slug' }).slug, 'bad-slug')

console.log('Blog sanitization and publishing validation checks passed.')
