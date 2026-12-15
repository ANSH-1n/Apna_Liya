import type { Metadata } from 'next';
import { canonicalUrl } from '@/lib/canonical';

const path = '/services/best-software-agency-katra';
const title = 'Digital Growth Services for Katra Businesses | SniperCoders';
const description = 'Booking-friendly websites, social media, video content, digital advertising and local search support for Katra businesses. SniperCoders has completed social and website projects for Katra clients.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['digital marketing Katra', 'social media marketing Katra', 'website development Katra', 'hotel website Katra', 'video editing Katra', 'local SEO Katra'],
  alternates: { canonical: canonicalUrl(path) },
  robots: { index: true, follow: true },
  openGraph: { type: 'website', url: canonicalUrl(path), title, description, siteName: 'SniperCoders', locale: 'en_IN' },
  twitter: { card: 'summary', title, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
