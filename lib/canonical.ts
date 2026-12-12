export const CANONICAL_ORIGIN = 'https://www.snipercoders.in'

export function canonicalUrl(path: string) {
  const normalizedPath = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`
  return `${CANONICAL_ORIGIN}${normalizedPath}`
}
