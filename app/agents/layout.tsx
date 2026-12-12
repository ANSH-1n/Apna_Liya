import type { Metadata } from 'next'
import { canonicalUrl } from '@/lib/canonical'

export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/agents') },
}

export default function AgentsLayout({ children }: { children: React.ReactNode }) {
  return children
}
