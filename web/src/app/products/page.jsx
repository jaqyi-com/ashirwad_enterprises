import Catalog from '@/components/Catalog';
import PageHero, { DemoNotice } from '@/components/PageHero';
import { getCatalog, toIndex } from '@/lib/catalog';
import { site } from '@/lib/site';
import Link from 'next/link';

export const metadata = {
  title: 'Product catalogue',
  description: `Browse ${site.productCountLabel} sheet-metal products from ${site.name}: brackets, laser-cut parts, pressed components, welded assemblies and plated parts. Search by SKU, material and thickness.`,
  alternates: { canonical: '/products/' },
};

export const revalidate = 60;

export default async function ProductsPage() {
  const { categories, facets, isDemo, products } = await getCatalog();
  return (
    <>
      {isDemo && <DemoNotice />}
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Products' }]}
        eyebrow={products.length ? `${products.length.toLocaleString('en-IN')} products · ${categories.length} categories` : 'Made to drawing'}
        title="Product catalogue"
        intro="Search the full range by name, SKU, material or thickness. Add parts to your RFQ list and send one enquiry for everything — or send a drawing for anything not listed."
      >
        <div className="mt-10 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c.slug} href={`/products/c/${c.slug}/`} className="border border-ink/15 bg-paper px-4 py-2 text-sm hover:border-ink hover:bg-ink hover:text-white">
              {c.name} <span className="ml-1 text-xs opacity-60">{c.count}</span>
            </Link>
          ))}
        </div>
      </PageHero>
      <section className="container-x py-12">
        <Catalog initialItems={products.slice(0, 24).map(toIndex)} initialTotal={products.length} categories={categories} facets={facets} />
      </section>
    </>
  );
}
