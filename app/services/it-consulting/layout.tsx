import type { Metadata } from 'next'
import { canonicalUrl } from '@/lib/canonical'

export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/services/it-consulting') },
}

export default function ItConsultingLayout({ children }: { children: React.ReactNode }) {
  return children
}
