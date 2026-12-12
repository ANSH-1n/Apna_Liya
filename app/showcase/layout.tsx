import type { Metadata } from 'next'
import { canonicalUrl } from '@/lib/canonical'

export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/showcase') },
}

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children
}
