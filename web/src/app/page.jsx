import Link from 'next/link';
import HeroSlider from '@/components/HeroSlider';
import PartGraphic from '@/components/PartGraphic';
import ProductCard from '@/components/ProductCard';
import { ArrowRight, Plus, Upload } from '@/components/Icons';
import { DemoNotice } from '@/components/PageHero';
import { CountUp } from '@/components/Motion';
import { featured, getCatalog, toIndex } from '@/lib/catalog';
import { infrastructure, site } from '@/lib/site';

const CAPABILITIES = [
  { title: 'Laser cutting', text: '3 kW and 1 kW machines', shape: 'plate', palette: 'ms', href: '/capabilities/#laser' },
  { title: 'Pressing & forming', text: '10-ton and 30-ton power presses', shape: 'bracket-u', palette: 'zinc', href: '/capabilities/#press' },
  { title: 'Welding & finishing', text: 'CO₂ welding, grinding, zinc plating', shape: 'frame', palette: 'ms', href: '/capabilities/#welding' },
];

const PROCESS = [
  ['Drawing', 'You send a drawing, sample or specification.'],
  ['Quote', 'Material, process and price confirmed.'],
  ['Cut', 'Profiles laser cut from sheet.'],
  ['Form', 'Pressed, pierced or bent to shape.'],
  ['Weld', 'Joined, ground and dressed.'],
  ['Finish', 'Zinc plated or finished to spec.'],
  ['Inspect & dispatch', 'Checked against drawing, packed, shipped.'],
];

function SectionHead({ eyebrow, title, href, linkLabel }) {
  return (
    <div data-reveal className="mb-8 flex items-end justify-between gap-6">
      <div>
        <h2 className="eyebrow">{eyebrow}</h2>
        {title && <p className="mt-1.5 text-sm text-muted">{title}</p>}
      </div>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-2 text-xs link-u">
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export const revalidate = 60;

export default async function Home() {
  const catalog = await getCatalog();
  const { categories, isDemo } = catalog;
  const top = featured(catalog, 5).map(toIndex);
  const countLabel = catalog.source === 'ims' ? catalog.products.length.toLocaleString('en-IN') : site.productCountLabel;
  return (
    <>
      {isDemo && <DemoNotice />}
      <HeroSlider productCount={catalog.products.length ? countLabel : ''} />

      {/* Capability band — dark, three columns */}
      <section className="bg-ink text-white">
        <div className="container-x grid divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
          {CAPABILITIES.map((c, n) => (
            <Link key={c.title} href={c.href} data-reveal style={{ '--d': `${n * 120}ms` }} className="group flex items-center gap-6 py-8 md:px-6 md:first:pl-0 md:last:pr-0">
              <div className="h-28 w-36 shrink-0 transition-transform duration-500 group-hover:scale-105">
                <PartGraphic shape={c.shape} palette={c.palette} seed={c.title} className="h-full w-full" />
              </div>
              <div>
                <h3 className="text-[15px] font-medium">{c.title}</h3>
                <p className="mt-1 text-xs text-white/50">{c.text}</p>
                <ArrowRight className="mt-4 h-5 w-5 text-white/70 transition-transform group-hover:translate-x-1.5 group-hover:text-bronze-200" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {catalog.products.length > 0 && (
        <>
      {/* Categories */}
      <section className="container-x py-20 md:py-24">
        <SectionHead eyebrow="Product categories" title={`${countLabel} parts across ${categories.length} product lines`} href="/products/" linkLabel="Full catalogue" />
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {categories.slice(0, 6).map((c, n) => (
            <Link key={c.slug} href={`/products/c/${c.slug}/`} data-reveal style={{ '--d': `${(n % 3) * 90}ms` }} className="sheen group relative flex aspect-[4/3] flex-col bg-sand p-5 transition-[background-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:bg-stone/70 hover:shadow-[0_24px_50px_-30px_rgba(20,20,20,.5)]">
              <span className="text-[11px] tabular-nums text-muted">0{n + 1}</span>
              <div className="relative min-h-0 flex-1">
                <PartGraphic category={c.slug} seed={c.slug} className="absolute inset-0 h-full w-full px-6 py-2 transition-transform duration-500 group-hover:scale-[1.05]" title={c.name} />
              </div>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 className="text-[15px] font-medium">{c.name}</h3>
                  <p className="mt-0.5 text-xs text-muted">{c.count} products</p>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-bronze text-white transition-transform group-hover:rotate-90">
                  <Plus className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Frequently requested */}
      <section className="container-x pb-20 md:pb-24">
        <SectionHead eyebrow="Frequently requested" title="Add parts to your RFQ list and get one quote" href="/products/" linkLabel="See all" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {top.map((it, n) => <ProductCard key={it.s} item={it} reveal={n} />)}
        </div>
      </section>

        </>
      )}

      {/* Process marquee */}
      <section aria-hidden="true" className="marquee overflow-hidden border-y border-line py-6">
        <div className="marquee-track flex w-max">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {['Laser cutting', 'Power pressing', 'CO₂ welding', 'Grinding', 'Zinc plating', 'Made to drawing', 'Since 2007'].map((w) => (
                <span key={w} className="flex items-center font-display text-4xl uppercase tracking-tight text-transparent [-webkit-text-stroke:1px_var(--color-ink)] md:text-6xl">
                  {w}
                  <span className="mx-8 inline-block h-3 w-3 rotate-45 bg-bronze md:mx-12" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Built for work — split */}
      <section className="grid lg:grid-cols-[1fr_1.45fr]">
        <div data-reveal="left" className="flex flex-col justify-center bg-stone/60 px-5 py-16 md:px-12 lg:py-24 lg:pl-[max(3rem,calc((100vw-1320px)/2+3rem))]">
          <p className="text-xs text-muted">Our approach</p>
          <h2 className="display mt-5 text-5xl font-normal md:text-6xl xl:text-7xl">Built<br />for work.</h2>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink/75">
            A family-run manufacturer since {site.established}. Cutting, pressing, welding and finishing happen under one roof, so one supplier owns your part from sheet to dispatch.
          </p>
          <Link href="/about/" className="mt-8 inline-flex w-fit items-center gap-2 text-sm link-u">About the company <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="blueprint relative overflow-hidden bg-graphite px-5 py-16 text-white md:px-12 lg:py-24">
          <div className="pointer-events-none absolute -right-16 -top-10 h-[120%] w-[70%] opacity-[0.16]">
            <PartGraphic shape="frame" palette="ss" seed="bg" className="h-full w-full" />
          </div>
          <p className="eyebrow relative text-bronze-200">Shop floor</p>
          <div className="relative mt-8 grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
            {[[3, ' kW', 'Laser cutting'], [1, ' kW', 'Laser cutting'], [30, ' T', 'Power press'], [10, ' T', 'Power press']].map(([v, u, l], n) => (
              <div key={v + l} data-reveal style={{ '--d': `${n * 100}ms` }} className="bg-graphite p-5">
                <p className="font-display text-4xl font-medium tracking-tight md:text-5xl"><CountUp to={v} suffix={u} /></p>
                <p className="mt-2 text-xs text-white/55">{l}</p>
              </div>
            ))}
          </div>
          <ul className="relative mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {infrastructure.map((g, n) => (
              <li key={g.group} data-reveal style={{ '--d': `${200 + n * 90}ms` }} className="border-t border-white/15 pt-4">
                <p className="text-sm font-medium">{g.group}</p>
                <p className="mt-1 text-sm text-white/55">{g.items.join(' · ')}</p>
              </li>
            ))}
          </ul>
          <Link href="/capabilities/" className="relative mt-10 inline-flex items-center gap-2 text-sm text-bronze-200 hover:text-white">See capabilities <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* Process */}
      <section className="container-x py-20 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div data-reveal>
            <p className="eyebrow text-bronze">How an order runs</p>
            <h2 className="display mt-4 text-5xl md:text-6xl">Drawing<br />to dispatch.</h2>
          </div>
          <ol className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
            {PROCESS.map(([t, d], n) => (
              <li key={t} data-reveal style={{ '--d': `${n * 70}ms` }} className="group bg-paper p-5 transition-colors duration-300 hover:bg-sand">
                <span className="flex items-center gap-3 font-display text-sm tabular-nums text-bronze">{String(n + 1).padStart(2, '0')}<span className="h-px w-0 bg-bronze transition-all duration-500 group-hover:w-10" /></span>
                <h3 className="mt-6 font-medium">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </li>
            ))}
            <li data-reveal style={{ '--d': '490ms' }} className="bg-ink p-5 text-white">
              <Link href="/rfq/" className="flex h-full flex-col justify-between">
                <span className="text-sm text-white/60">Start with step one</span>
                <span className="mt-6 inline-flex items-center gap-2 font-medium text-bronze-200">Send a drawing <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </li>
          </ol>
        </div>
      </section>

      {/* Quality teaser */}
      <section className="border-y border-line bg-sand">
        <div className="container-x grid gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:items-center md:py-20">
          <div data-reveal>
            <p className="eyebrow text-bronze">Quality</p>
            <h2 className="display mt-4 text-4xl md:text-5xl">Checked at every stage, not just at the end.</h2>
          </div>
          <div>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {['Raw material check', 'Layout inspection', 'Weld inspection', 'Grinding & finish check', 'Final product verification', 'Rework & rejection tracking'].map((q, i) => (
                <li key={q} data-reveal style={{ '--d': `${i * 70}ms` }} className="flex items-center gap-3"><span className="h-1.5 w-1.5 shrink-0 bg-bronze" />{q}</li>
              ))}
            </ul>
            <Link href="/quality/" className="mt-8 inline-flex items-center gap-2 text-sm link-u">How we control quality <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="blueprint absolute inset-0" />
        <div className="container-x relative grid gap-10 py-20 md:grid-cols-[1.4fr_1fr] md:items-center md:py-28">
          <div>
            <h2 data-reveal="clip" className="display text-5xl md:text-7xl lg:text-8xl">Have a<br />drawing?</h2>
            <p className="mt-6 max-w-md text-white/65">Send it with the quantity, material and finish. PDF, DXF, DWG or STEP — we will come back with a quote.</p>
          </div>
          <div data-reveal="right" style={{ '--d': '200ms' }} className="flex flex-col gap-3 md:items-end">
            <Link href="/rfq/" className="btn-bronze w-full !py-5 md:w-auto"><Upload className="h-5 w-5" /> Upload drawing &amp; get a quote</Link>
            <Link href="/products/" className="btn w-full border border-white/25 text-white hover:bg-white hover:text-ink md:w-auto">Or browse the catalogue</Link>
          </div>
        </div>
      </section>
    </>
  );
}
