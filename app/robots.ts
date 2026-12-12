// app/robots.ts
import type { MetadataRoute } from 'next'
import { CANONICAL_ORIGIN } from '@/lib/canonical'

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin/',
        '/snipercoders/admin/',
        '/*?utm_',
        '/*?fbclid=',
        '/*?gclid=',
        '/*?ref=',
      ],
    },
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
  }
}
