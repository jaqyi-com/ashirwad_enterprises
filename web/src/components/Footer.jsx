import Link from 'next/link';
import Logo from './Logo';
import { nav, site } from '@/lib/site';

export default function Footer({ company: c, categories }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo dark />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">
            Laser-cut parts, brackets, pressed components and welded fabrications, made to drawing in {site.city} since {site.established}.
          </p>
          <Link href="/rfq/" className="btn-bronze mt-8">Send your drawing</Link>
        </div>
        <div>
          <h3 className="eyebrow text-white/40">Products</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {categories.slice(0, 8).map((cat) => (
              <li key={cat.slug}><Link href={`/products/c/${cat.slug}/`} className="text-white/75 hover:text-white">{cat.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow text-white/40">Company</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {nav.map((n) => (
              <li key={n.href}><Link href={n.href} className="text-white/75 hover:text-white">{n.label}</Link></li>
            ))}
            <li><Link href="/rfq/" className="text-white/75 hover:text-white">Request for quotation</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow text-white/40">Contact</h3>
          <address className="mt-5 space-y-3 text-sm not-italic text-white/75">
            <p>{c.address}</p>
            {c.phone && <p><a href={`tel:${c.phone.replace(/\s/g, '')}`} className="hover:text-white">{c.phone}</a></p>}
            {c.email && <p><a href={`mailto:${c.email}`} className="hover:text-white">{c.email}</a></p>}
            <p className="text-white/50">{site.hours}</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/40 md:flex-row md:items-center md:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          {c.gstin && <p>GSTIN: {c.gstin}</p>}
        </div>
      </div>
    </footer>
  );
}
