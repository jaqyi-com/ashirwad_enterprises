'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import { Clipboard, Close, Menu, Phone, Search, ArrowRight, Mail } from './Icons';
import { useRfq } from './RfqProvider';
import { nav, site } from '@/lib/site';
import { loadIndex, search } from '@/lib/search';
import { useCompany } from './CompanyProvider';
import PartGraphic from './PartGraphic';

function SearchOverlay({ onClose }) {
  const [q, setQ] = useState('');
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const router = useRouter();
  const input = useRef(null);

  useEffect(() => {
    input.current?.focus();
    loadIndex().then(setItems).catch(() => setFailed(true));
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const results = items && q.trim() ? search(items, q).slice(0, 8) : [];
  const submit = (e) => {
    e.preventDefault();
    router.push(`/products/?q=${encodeURIComponent(q.trim())}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm animate-[fade_.15s_ease-out]" onClick={onClose}>
      <div className="bg-paper shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="container-x py-6">
          <form onSubmit={submit} className="flex items-center gap-4 border-b border-ink pb-4">
            <Search className="h-6 w-6 shrink-0 text-muted" />
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products by name, SKU, material, thickness…"
              className="w-full bg-transparent text-xl outline-none placeholder:text-muted/60 md:text-2xl"
              aria-label="Search products"
            />
            <button type="button" onClick={onClose} className="p-2 hover:text-bronze" aria-label="Close search">
              <Close />
            </button>
          </form>
          <div className="max-h-[60vh] overflow-y-auto py-4">
            {failed && <p className="py-4 text-sm text-muted">Search is unavailable right now. Press Enter to open the catalogue.</p>}
            {!q.trim() && <p className="py-2 text-sm text-muted">Try “bracket”, “SS 304”, “3 mm” or a SKU.</p>}
            {q.trim() && items && results.length === 0 && <p className="py-2 text-sm text-muted">No products match “{q}”. You can still send us your drawing for a quote.</p>}
            <ul className="grid gap-1 sm:grid-cols-2">
              {results.map((r) => (
                <li key={r.s}>
                  <Link href={`/products/${r.u}/`} onClick={onClose} className="flex items-center gap-4 p-2 hover:bg-sand">
                    <span className="grid h-14 w-16 shrink-0 place-items-center bg-sand">
                      <PartGraphic shape={r.h} category={r.c} seed={r.s} material={r.m} finish={r.f} className="h-12 w-14" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{r.n}</span>
                      <span className="block truncate text-xs text-muted">{r.s} · {r.m}{r.t ? ` · ${r.t}` : ''}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {q.trim() && results.length > 0 && (
              <button onClick={submit} className="mt-4 inline-flex items-center gap-2 text-sm font-medium link-u">
                See all results in the catalogue <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const { count, ready } = useRfq();
  const company = useCompany();
  const closeSearch = useCallback(() => setSearching(false), []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <div className="bg-ink text-[12px] text-white/80">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <p className="truncate">Sheet metal fabrication · Laser cutting · Pressing · Welding — {site.city}, since {site.established}</p>
          <div className="hidden items-center gap-6 md:flex">
            {company.phone && (
              <a href={`tel:${company.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 hover:text-white"><Phone className="h-3.5 w-3.5" />{company.phone}</a>
            )}
            {company.email && (
              <a href={`mailto:${company.email}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="h-3.5 w-3.5" />{company.email}</a>
            )}
            <Link href="/rfq/" className="text-bronze-200 hover:text-white">Request a quote</Link>
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-md">
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Logo />
          <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
            {nav.map((n) => {
              const active = pathname.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} className={`relative py-2 text-[14px] transition-colors hover:text-bronze ${active ? 'text-bronze' : ''}`}>
                  {n.label}
                  {active && <span className="absolute inset-x-0 -bottom-[1px] h-px bg-bronze" />}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1 sm:gap-3">
            <button onClick={() => setSearching(true)} className="inline-flex items-center gap-2 p-2 text-sm hover:text-bronze" aria-label="Search products">
              <Search /><span className="hidden xl:inline">Search</span>
            </button>
            <Link href="/rfq/" className="relative inline-flex items-center gap-2 p-2 text-sm hover:text-bronze" aria-label={`RFQ list, ${count} items`}>
              <Clipboard />
              <span className="hidden xl:inline">RFQ list</span>
              {ready && count > 0 && (
                <span key={count} className="absolute right-0 top-0 grid h-[18px] min-w-[18px] animate-[pop_.45s_ease-out] place-items-center rounded-full bg-bronze px-1 text-[10px] font-semibold text-white xl:static xl:ml-0.5">{count}</span>
              )}
            </Link>
            <Link href="/rfq/" className="btn-bronze ml-2 hidden !px-5 !py-2.5 md:inline-flex">Get a quote</Link>
            <button onClick={() => setOpen((o) => !o)} className="p-2 lg:hidden" aria-label="Menu" aria-expanded={open}>
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="border-t border-ink/10 bg-paper lg:hidden" aria-label="Mobile">
            <div className="container-x flex flex-col py-3">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="flex items-center justify-between border-b border-ink/5 py-4 font-display text-2xl uppercase">
                  {n.label} <ArrowRight className="h-5 w-5 text-muted" />
                </Link>
              ))}
              <Link href="/rfq/" className="btn-bronze mt-5">Get a quote</Link>
            </div>
          </nav>
        )}
      </header>
      {searching && <SearchOverlay onClose={closeSearch} />}
    </>
  );
}
