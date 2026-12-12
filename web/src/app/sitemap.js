import { getCatalog } from '@/lib/catalog';
import { site } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap() {
  const { categories, products } = await getCatalog();
  const now = new Date();
  const pages = ['', 'products/', 'capabilities/', 'quality/', 'about/', 'contact/', 'rfq/'].map((p) => ({
    url: `${site.url}/${p}`, lastModified: now, changeFrequency: 'monthly', priority: p === '' ? 1 : 0.8,
  }));
  const cats = categories.map((c) => ({ url: `${site.url}/products/c/${c.slug}/`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 }));
  const prods = products.filter((p) => !p.demo).map((p) => ({ url: `${site.url}/products/${p.slug}/`, lastModified: p.updatedAt ? new Date(p.updatedAt) : now, changeFrequency: 'monthly', priority: 0.6 }));
  return [...pages, ...cats, ...prods];
}
