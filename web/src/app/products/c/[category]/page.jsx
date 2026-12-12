import { notFound } from 'next/navigation';
import Catalog from '@/components/Catalog';
import PageHero, { DemoNotice } from '@/components/PageHero';
import PartGraphic from '@/components/PartGraphic';
import { getCatalog, toIndex } from '@/lib/catalog';

export const revalidate = 60;
export const dynamicParams = true; // categories added in the IMS later are built on first visit
export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const { categories } = await getCatalog();
  const c = categories.find((x) => x.slug === category);
  if (!c) return {};
  return { title: c.name, description: c.description, alternates: { canonical: `/products/c/${c.slug}/` } };
}

export default async function CategoryPage({ params }) {
  const { category } = await params;
  const { categories, facets, isDemo, products } = await getCatalog();
  const c = categories.find((x) => x.slug === category);
  if (!c) notFound();
  const list = products.filter((p) => p.category === c.slug);
  // facets limited to what exists in this category
  const local = {
    material: facets.material.filter((m) => list.some((p) => p.material === m)),
    finish: facets.finish.filter((f) => list.some((p) => p.finish === f)),
    process: facets.process.filter((x) => list.some((p) => p.process.includes(x))),
  };
  return (
    <>
      {isDemo && <DemoNotice />}
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Products', href: '/products/' }, { label: c.name }]}
        eyebrow={`${list.length} products`}
        title={c.name}
        intro={c.description}
      >
        <div className="pointer-events-none absolute -right-10 bottom-0 hidden h-[110%] w-[38%] opacity-90 lg:block">
          <PartGraphic category={c.slug} seed={c.slug + '2'} className="h-full w-full" />
        </div>
      </PageHero>
      <section className="container-x py-12">
        <Catalog presetCategory={c.slug} initialItems={list.slice(0, 24).map(toIndex)} initialTotal={list.length} categories={categories} facets={local} />
      </section>
    </>
  );
}
