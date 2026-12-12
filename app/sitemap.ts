import type { MetadataRoute } from 'next';
import { indexablePages } from '@/lib/pages';
import { canonicalUrl } from '@/lib/canonical';
import { getPublishedBlogArticles } from '@/lib/blog-read';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const priority: Record<string, number> = {
  home: 1, pillar: 0.9, hub: 0.8, industry: 0.7, service: 0.7, area: 0.6, guide: 0.6, static: 0.5,
};
const frequency: Record<string, NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>> = {
  home: 'weekly', pillar: 'weekly', hub: 'monthly', industry: 'monthly', service: 'monthly', area: 'monthly', guide: 'monthly', static: 'yearly',
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const page of indexablePages) {
    const url = canonicalUrl(page.path);
    routes.set(new URL(url).pathname, {
      url,
      lastModified: new Date(page.updatedAt),
      changeFrequency: frequency[page.cluster],
      priority: page.priority ?? priority[page.cluster],
    });
  }
  if (!routes.has('/blog')) {
    routes.set('/blog', { url: canonicalUrl('/blog'), lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 });
  }

  try {
    const articles = await getPublishedBlogArticles(5000);
    for (const article of articles) {
      const url = canonicalUrl(`/blog/${article.slug}`);
      routes.set(new URL(url).pathname, {
        url,
        lastModified: new Date(article.updatedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.65,
      });
    }
    return [...routes.values()];
  } catch (error) {
    console.error('Unable to add blog articles to sitemap', error);
    return [...routes.values()];
  }
}
