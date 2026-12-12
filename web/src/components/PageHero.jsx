import Link from 'next/link';

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.href ? <Link href={it.href} className="hover:text-ink">{it.label}</Link> : <span className="text-ink">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function PageHero({ crumbs, eyebrow, title, intro, children, dark = false }) {
  return (
    <section className={`${dark ? 'bg-ink text-white' : 'paper-grid border-b border-line'} relative overflow-hidden`}>
      <div className="container-x py-14 md:py-20">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <p data-reveal className={`eyebrow mt-10 ${dark ? 'text-bronze-200' : 'text-bronze'}`}>{eyebrow}</p>}
        <h1 data-reveal="clip" style={{ '--d': '80ms' }} className="display mt-4 max-w-5xl text-[44px] sm:text-6xl md:text-7xl lg:text-[88px]">{title}</h1>
        {intro && <p data-reveal style={{ '--d': '220ms' }} className={`mt-6 max-w-2xl text-base leading-relaxed md:text-lg ${dark ? 'text-white/70' : 'text-muted'}`}>{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function DemoNotice() {
  return (
    <div className="border-b border-bronze/30 bg-bronze-200/40 text-sm">
      <div className="container-x py-2.5">
        <strong className="font-semibold">Sample catalogue.</strong> These products are placeholders for preview. Replace <code className="bg-white/60 px-1">web/data/products.csv</code> with the real product list.
      </div>
    </div>
  );
}
