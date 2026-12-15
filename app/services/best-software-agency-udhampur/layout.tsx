import type { Metadata } from 'next';
import { canonicalUrl } from '@/lib/canonical';

const path = '/services/best-software-agency-udhampur';
const title = 'Digital Growth Agency in Udhampur | SniperCoders';
const description = 'Website development, social media marketing, video content, digital advertising and local SEO for Udhampur businesses. SniperCoders has completed social and website projects for Udhampur clients.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['digital marketing Udhampur', 'social media marketing Udhampur', 'website development Udhampur', 'video editing Udhampur', 'local SEO Udhampur', 'custom software Udhampur'],
  alternates: { canonical: canonicalUrl(path) },
  robots: { index: true, follow: true },
  openGraph: { type: 'website', url: canonicalUrl(path), title, description, siteName: 'SniperCoders', locale: 'en_IN' },
  twitter: { card: 'summary', title, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
