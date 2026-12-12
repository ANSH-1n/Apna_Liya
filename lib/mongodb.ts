import { MongoClient } from 'mongodb'
import type { QuoteRequestDocument } from './leads'
import type { BlogDocument, BlogSlugRedirect } from './blog-types'

const uri = process.env.MONGODB_URI

const options = {
  serverSelectionTimeoutMS: 8_000,
  connectTimeoutMS: 8_000,
  maxPoolSize: 10,
}

let clientPromise: Promise<MongoClient> | undefined
let indexesPromise: Promise<void> | undefined
let blogIndexesPromise: Promise<void> | undefined

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

function getClientPromise() {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured')
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, options)
      global._mongoClientPromise = client.connect()
    }
    clientPromise = global._mongoClientPromise
  } else if (!clientPromise) {
    const client = new MongoClient(uri, options)
    clientPromise = client.connect()
  }

  return clientPromise
}

export async function getDatabase() {
  const connectedClient = await getClientPromise()
  return connectedClient.db()
}

export async function getBlogsCollection() {
  const db = await getDatabase()
  const collection = db.collection<BlogDocument>('blog_articles')

  if (!blogIndexesPromise) {
    blogIndexesPromise = Promise.all([
      collection.createIndex({ slug: 1 }, { unique: true, name: 'blog_slug_unique' }),
      collection.createIndex({ status: 1, publishedAt: -1 }, { name: 'blog_status_publishedAt' }),
      collection.createIndex({ status: 1, scheduledAt: 1 }, { name: 'blog_status_scheduledAt' }),
      collection.createIndex({ updatedAt: -1 }, { name: 'blog_updatedAt' }),
      db.collection<BlogSlugRedirect>('blog_slug_redirects').createIndex({ oldSlug: 1 }, { unique: true, name: 'blog_old_slug_unique' }),
    ]).then(() => undefined).catch((error) => {
      blogIndexesPromise = undefined
      throw error
    })
  }

  await blogIndexesPromise
  return collection
}

export async function getBlogSlugRedirectsCollection() {
  const db = await getDatabase()
  return db.collection<BlogSlugRedirect>('blog_slug_redirects')
}

export async function getQuoteRequestsCollection() {
  const connectedClient = await getClientPromise()
  const collection = connectedClient.db().collection<QuoteRequestDocument>('quote_requests')

  if (!indexesPromise) {
    indexesPromise = collection
      .createIndexes([
        { key: { email: 1 }, name: 'email_1' },
        { key: { whatsappNumber: 1 }, name: 'whatsappNumber_1' },
        { key: { serviceRequired: 1 }, name: 'serviceRequired_1' },
        { key: { status: 1 }, name: 'status_1' },
        { key: { createdAt: -1 }, name: 'createdAt_-1' },
        { key: { selectedPackage: 1 }, name: 'selectedPackage_1' },
        { key: { selectedPlan: 1 }, name: 'selectedPlan_1' },
        { key: { nextFollowUpDate: 1 }, name: 'nextFollowUpDate_1' },
        { key: { priority: 1 }, name: 'priority_1' },
      ])
      .then(() => undefined)
      .catch((error) => {
        indexesPromise = undefined
        console.error('Failed to create quote request indexes', error)
      })
  }

  await indexesPromise
  return collection
}
