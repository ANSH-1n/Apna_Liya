import type { Metadata } from 'next'
import { canonicalUrl } from '@/lib/canonical'

export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/showcase/websites') },
}

export default function WebsitesShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children
}
