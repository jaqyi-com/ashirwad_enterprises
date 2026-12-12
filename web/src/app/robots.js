import { site } from '@/lib/site';
export default function robots() {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/rfq/'] }], sitemap: `${site.url}/sitemap.xml` };
}
