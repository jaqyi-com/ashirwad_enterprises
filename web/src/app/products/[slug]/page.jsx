import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddToRfq from '@/components/AddToRfq';
import PartGraphic from '@/components/PartGraphic';
import ProductGallery from '@/components/ProductGallery';
import ProductCard from '@/components/ProductCard';
import { Breadcrumbs, DemoNotice } from '@/components/PageHero';
import { getCatalog, related, toIndex } from '@/lib/catalog';
import { site } from '@/lib/site';
import { ArrowRight, Upload } from '@/components/Icons';

export const revalidate = 60;
export const dynamicParams = true; // products ticked in the IMS later are built on first visit
export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = (await getCatalog()).bySlug.get(slug);
  if (!p) return {};
  const spec = [p.material, p.thickness, p.finish].filter(Boolean).join(', ');
  return {
    title: `${p.name} (${p.sku})`,
    description: p.description?.slice(0, 155) || `${p.name} — ${spec}. Manufactured by ${site.name}, ${site.city}.`,
    alternates: { canonical: `/products/${p.slug}/` },
    ...(p.demo && { robots: { index: false } }),
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const p = catalog.bySlug.get(slug);
  if (!p) notFound();
  const cat = catalog.categories.find((c) => c.slug === p.category) || { slug: p.category, name: 'Products', short: 'Products' };
  const rel = related(catalog, p, 4);
  const drawing = (
    <>
      <div className="float-slow h-full w-full"><PartGraphic shape={p.shape} category={p.category} seed={p.sku} material={p.material} finish={p.finish} title={p.name} className="h-full w-full" /></div>
      <span className="absolute bottom-4 left-4 text-[10px] uppercase tracking-widest text-muted">Illustration — actual part may differ</span>
    </>
  );
  const specs = [
    ['Reference', p.sku],
    ['Category', cat.name],
    ['Material', p.material],
    ['Thickness', p.thickness],
    ['Dimensions', p.dimensions],
    ['Finish', p.finish],
    ['Approx. weight', p.weight],
    ['Unit', p.unit && p.unit !== 'pcs' ? p.unit : ''],
    ['Processes', p.process.join(' → ')],
  ].filter(([, v]) => v);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.sku,
    category: cat.name,
    description: p.description,
    material: p.material || undefined,
    brand: { '@type': 'Brand', name: site.name },
    manufacturer: { '@type': 'Organization', name: site.name },
    url: `${site.url}/products/${p.slug}/`,
    ...(p.images?.length && { image: p.images.map((u) => (u.startsWith('http') ? u : site.url + u)) }),
  };

  return (
    <>
      {p.demo && <DemoNotice />}
      <div className="container-x pt-8">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Products', href: '/products/' }, { label: cat.name, href: `/products/c/${cat.slug}/` }, { label: p.name }]} />
      </div>

      <section className="container-x grid gap-10 py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <div data-reveal="scale" className="relative aspect-[5/4] bg-sand p-10 md:p-16 lg:sticky lg:top-28 lg:self-start">
          {p.images?.length ? <ProductGallery images={p.images} alt={p.name} fallback={drawing} /> : drawing}
          <span className="absolute left-4 top-4 bg-paper px-3 py-1 text-[11px] font-medium uppercase tracking-wider">{cat.short || cat.name}</span>
        </div>

        <div>
          <p className="eyebrow text-bronze">{p.sku}</p>
          <h1 className="mt-3 font-display text-4xl font-medium uppercase leading-[0.98] tracking-tight md:text-5xl">{p.name}</h1>
          {p.description && <p className="mt-6 leading-relaxed text-muted">{p.description}</p>}

          <AddToRfq product={{ sku: p.sku, slug: p.slug, name: p.name, category: p.category, material: p.material, finish: p.finish, shape: p.shape }} />

          <dl className="mt-10 border-t border-ink">
            {specs.map(([k, v], n) => (
              <div key={k} data-reveal style={{ '--d': `${n * 50}ms` }} className="grid grid-cols-[140px_1fr] gap-4 border-b border-line py-3 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex items-start gap-4 bg-ink p-6 text-white">
            <Upload className="mt-0.5 h-6 w-6 shrink-0 text-bronze-200" />
            <div>
              <p className="font-medium">Need a different size, hole pattern or finish?</p>
              <p className="mt-1 text-sm text-white/60">Send your drawing (PDF, DXF, DWG or STEP) and we will quote the custom part.</p>
              <Link href="/rfq/" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-bronze-200 hover:text-white">Upload a drawing <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      {rel.length > 0 && (
        <section className="container-x pb-20 pt-6">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="eyebrow">More {cat.name}</h2>
            <Link href={`/products/c/${cat.slug}/`} className="inline-flex items-center gap-2 text-xs link-u">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {rel.map((r, n) => <ProductCard key={r.sku} item={toIndex(r)} reveal={n} />)}
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
