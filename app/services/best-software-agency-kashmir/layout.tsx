import type { Metadata } from 'next';
import { canonicalUrl } from '@/lib/canonical';

const path = '/services/best-software-agency-kashmir';
const title = 'Digital Marketing and Web Services in Kashmir | SniperCoders';
const description = 'Social media, websites, video content, advertising and search support for Kashmir businesses. SniperCoders has completed social media and website development projects for Kashmir clients.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['digital marketing Kashmir', 'social media management Kashmir', 'web development Kashmir', 'website design Srinagar', 'video content Kashmir', 'local SEO Kashmir'],
  alternates: { canonical: canonicalUrl(path) },
  robots: { index: true, follow: true },
  openGraph: { type: 'website', url: canonicalUrl(path), title, description, siteName: 'SniperCoders', locale: 'en_IN' },
  twitter: { card: 'summary', title, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
