import assert from 'node:assert/strict'

const baseUrl = process.env.BLOG_TEST_BASE_URL || 'http://localhost:3017'
const requests = [
  ['/api/admin/blogs', { method: 'GET' }, 401],
  ['/api/admin/blogs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ article: {} }) }, 401],
  ['/api/admin/blogs/not-an-id', { method: 'GET' }, 401],
  ['/api/admin/blogs/not-an-id', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ article: {} }) }, 401],
  ['/api/admin/blogs/not-an-id', { method: 'DELETE' }, 401],
  ['/api/admin/blogs/upload', { method: 'POST' }, 401],
  ['/api/cron/publish-scheduled', { method: 'GET' }, 401],
  ['/snipercoders/admin/blog-preview/not-an-id', { method: 'GET' }, 404],
]

for (const [path, options, expectedStatus] of requests) {
  const response = await fetch(`${baseUrl}${path}`, options)
  assert.equal(response.status, expectedStatus, `${options.method} ${path} must return ${expectedStatus}`)
  console.log(`${options.method} ${path} -> ${response.status}`)
}

console.log('Blog API and preview access-control checks passed.')
