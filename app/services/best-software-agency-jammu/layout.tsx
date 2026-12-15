import type { Metadata } from 'next';
import { canonicalUrl } from '@/lib/canonical';

const path = '/services/best-software-agency-jammu';
const title = 'Digital Growth Agency in Jammu | SniperCoders';
const description = 'Social media marketing, website development, video content, digital advertising and local SEO for businesses in Jammu. SniperCoders has completed social and website projects for Jammu clients.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['digital marketing agency Jammu', 'social media marketing Jammu', 'website development Jammu', 'video editing Jammu', 'local SEO Jammu', 'Google Business Profile optimisation Jammu'],
  alternates: { canonical: canonicalUrl(path) },
  robots: { index: true, follow: true },
  openGraph: { type: 'website', url: canonicalUrl(path), title, description, siteName: 'SniperCoders', locale: 'en_IN' },
  twitter: { card: 'summary', title, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
