import type { Metadata } from 'next'
import { canonicalUrl } from '@/lib/canonical'

export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/services/app-development') },
}

export default function AppDevelopmentLayout({ children }: { children: React.ReactNode }) {
  return children
}
