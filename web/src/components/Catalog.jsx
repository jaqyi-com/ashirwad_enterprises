'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import ProductCard from './ProductCard';
import { Close, Filter, Grid, List, Search, ArrowRight } from './Icons';
import { loadIndex, search } from '@/lib/search';

const PER_PAGE = 24;
const SORTS = {
  relevance: { label: 'Relevance' },
  name: { label: 'Name A–Z', fn: (a, b) => a.n.localeCompare(b.n) },
  sku: { label: 'SKU', fn: (a, b) => a.s.localeCompare(b.s, undefined, { numeric: true }) },
};

const empty = { q: '', cat: [], m: [], f: [], p: [], sort: 'relevance', page: 1, view: 'grid' };

function readUrl(preset) {
  if (typeof window === 'undefined') return { ...empty, cat: preset ? [preset] : [] };
  const u = new URLSearchParams(window.location.search);
  const list = (k) => (u.get(k) ? u.get(k).split(',').filter(Boolean) : []);
  return {
    q: u.get('q') || '',
    cat: preset ? [preset] : list('cat'),
    m: list('m'),
    f: list('f'),
    p: list('p'),
    sort: SORTS[u.get('sort')] ? u.get('sort') : 'relevance',
    page: Math.max(1, Number(u.get('page')) || 1),
    view: u.get('view') === 'list' ? 'list' : 'grid',
  };
}

function writeUrl(s, preset) {
  const u = new URLSearchParams();
  if (s.q) u.set('q', s.q);
  if (!preset && s.cat.length) u.set('cat', s.cat.join(','));
  for (const k of ['m', 'f', 'p']) if (s[k].length) u.set(k, s[k].join(','));
  if (s.sort !== 'relevance') u.set('sort', s.sort);
  if (s.page > 1) u.set('page', String(s.page));
  if (s.view !== 'grid') u.set('view', s.view);
  const qs = u.toString();
  window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
}

function FacetGroup({ title, options, selected, onToggle, counts, labels }) {
  const [more, setMore] = useState(false);
  if (!options.length) return null;
  const shown = more ? options : options.slice(0, 8);
  return (
    <fieldset className="border-t border-line py-5">
      <legend className="eyebrow float-left mb-3 w-full text-muted">{title}</legend>
      <div className="clear-both space-y-2">
        {shown.map((o) => {
          const n = counts[o] || 0;
          const on = selected.includes(o);
          return (
            <label key={o} className={`flex cursor-pointer items-center gap-3 text-sm ${!n && !on ? 'opacity-40' : ''}`}>
              <input type="checkbox" checked={on} onChange={() => onToggle(o)} className="h-4 w-4 accent-[#8b5e3c]" />
              <span className="flex-1">{labels?.[o] || o}</span>
              <span className="text-xs text-muted tabular-nums">{n}</span>
            </label>
          );
        })}
      </div>
      {options.length > 8 && (
        <button onClick={() => setMore((m) => !m)} className="mt-3 text-xs font-medium text-bronze">
          {more ? 'Show less' : `Show all ${options.length}`}
        </button>
      )}
    </fieldset>
  );
}

export default function Catalog({ initialItems, initialTotal, categories, facets, presetCategory = null }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [s, setS] = useState(() => ({ ...empty, cat: presetCategory ? [presetCategory] : [] }));
  const [drawer, setDrawer] = useState(false);
  const [qInput, setQInput] = useState('');

  useEffect(() => {
    const fromUrl = readUrl(presetCategory);
    setS(fromUrl);
    setQInput(fromUrl.q);
    loadIndex().then(setItems).catch(() => setError(true));
  }, [presetCategory]);

  useEffect(() => {
    if (items) writeUrl(s, presetCategory);
  }, [s, items, presetCategory]);

  // debounce typing into the search box
  useEffect(() => {
    const t = setTimeout(() => setS((p) => (p.q === qInput ? p : { ...p, q: qInput, page: 1 })), 180);
    return () => clearTimeout(t);
  }, [qInput]);

  const catLabels = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c.name])), [categories]);

  const { results, counts } = useMemo(() => {
    if (!items) return { results: null, counts: {} };
    const base = search(items, s.q);
    const pass = (it, skip) =>
      (skip === 'cat' || !s.cat.length || s.cat.includes(it.c)) &&
      (skip === 'm' || !s.m.length || s.m.includes(it.m)) &&
      (skip === 'f' || !s.f.length || s.f.includes(it.f)) &&
      (skip === 'p' || !s.p.length || (it.p || []).some((x) => s.p.includes(x)));
    // facet counts ignore their own group, so options stay selectable
    const counts = { cat: {}, m: {}, f: {}, p: {} };
    for (const it of base) {
      if (pass(it, 'cat')) counts.cat[it.c] = (counts.cat[it.c] || 0) + 1;
      if (pass(it, 'm')) counts.m[it.m] = (counts.m[it.m] || 0) + 1;
      if (pass(it, 'f')) counts.f[it.f] = (counts.f[it.f] || 0) + 1;
      if (pass(it, 'p')) for (const x of it.p || []) counts.p[x] = (counts.p[x] || 0) + 1;
    }
    let results = base.filter((it) => pass(it));
    const sorter = SORTS[s.sort].fn;
    if (sorter) results = [...results].sort(sorter);
    return { results, counts };
  }, [items, s]);

  const total = results ? results.length : initialTotal;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(s.page, pages);
  const visible = results ? results.slice((page - 1) * PER_PAGE, page * PER_PAGE) : initialItems;

  const toggle = (k) => (v) => setS((p) => ({ ...p, page: 1, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));
  const setPage = (n) => {
    setS((p) => ({ ...p, page: n }));
    document.getElementById('catalog-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const activeChips = [
    ...(presetCategory ? [] : s.cat.map((v) => ['cat', v, catLabels[v] || v])),
    ...s.m.map((v) => ['m', v, v]),
    ...s.f.map((v) => ['f', v, v]),
    ...s.p.map((v) => ['p', v, v]),
  ];
  const clearAll = () => {
    setQInput('');
    setS((p) => ({ ...empty, view: p.view, cat: presetCategory ? [presetCategory] : [] }));
  };

  const filters = (
    <div>
      {!presetCategory && (
        <FacetGroup title="Category" options={categories.map((c) => c.slug)} labels={catLabels} selected={s.cat} onToggle={toggle('cat')} counts={items ? counts.cat : Object.fromEntries(categories.map((c) => [c.slug, c.count]))} />
      )}
      <FacetGroup title="Material" options={facets.material} selected={s.m} onToggle={toggle('m')} counts={counts.m || {}} />
      <FacetGroup title="Finish" options={facets.finish} selected={s.f} onToggle={toggle('f')} counts={counts.f || {}} />
      <FacetGroup title="Process" options={facets.process} selected={s.p} onToggle={toggle('p')} counts={counts.p || {}} />
    </div>
  );

  return (
    <div id="catalog-top" className="scroll-mt-24">
      {/* toolbar */}
      <div className="flex flex-col gap-4 border-b border-ink pb-5 md:flex-row md:items-center md:justify-between">
        <label className="flex flex-1 items-center gap-3 md:max-w-xl">
          <Search className="h-5 w-5 shrink-0 text-muted" />
          <input
            type="search"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Search by name, SKU, material, thickness…"
            className="w-full bg-transparent py-2 text-base outline-none placeholder:text-muted/70"
            aria-label="Search catalogue"
          />
        </label>
        <div className="flex items-center gap-3">
          <button onClick={() => setDrawer(true)} className="btn-outline !px-4 !py-2 lg:hidden">
            <Filter className="h-4 w-4" /> Filters{activeChips.length ? ` (${activeChips.length})` : ''}
          </button>
          <select
            value={s.sort}
            onChange={(e) => setS((p) => ({ ...p, sort: e.target.value, page: 1 }))}
            className="border border-line bg-transparent px-3 py-2 text-sm"
            aria-label="Sort"
          >
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <div className="hidden border border-line sm:flex">
            {[['grid', Grid], ['list', List]].map(([v, Icon]) => (
              <button key={v} onClick={() => setS((p) => ({ ...p, view: v }))} className={`p-2 ${s.view === v ? 'bg-ink text-white' : 'hover:bg-sand'}`} aria-label={`${v} view`} aria-pressed={s.view === v}>
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">{filters}</aside>

        <div>
          <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-2 text-muted tabular-nums">
              {results ? `${total.toLocaleString('en-IN')} product${total === 1 ? '' : 's'}` : `${initialTotal.toLocaleString('en-IN')} products`}
              {s.q && ` for “${s.q}”`}
            </span>
            {activeChips.map(([k, v, label]) => (
              <button key={k + v} onClick={() => toggle(k)(v)} className="inline-flex items-center gap-1.5 bg-sand px-3 py-1 text-xs hover:bg-stone">
                {label} <Close className="h-3 w-3" />
              </button>
            ))}
            {(activeChips.length > 0 || s.q) && (
              <button onClick={clearAll} className="text-xs font-medium text-bronze underline underline-offset-4">Clear all</button>
            )}
          </div>

          {error && <p className="mb-6 bg-sand p-4 text-sm">The full catalogue could not be loaded, so search and filters are off. Refresh the page to try again.</p>}

          {visible.length === 0 ? (
            <div className="bg-sand px-6 py-16 text-center">
              <p className="font-display text-2xl uppercase">{initialTotal === 0 && !activeChips.length && !s.q ? 'Catalogue coming soon' : 'No matching products'}</p>
              <p className="mx-auto mt-3 max-w-md text-sm text-muted">
                {initialTotal === 0 && !activeChips.length && !s.q
                  ? 'We are adding our products here. Most parts are made to drawing — send yours with the quantity and we will quote it.'
                  : 'We make most parts to drawing. If it is not listed, send us the drawing and quantity and we will quote it.'}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                {(activeChips.length > 0 || s.q) && <button onClick={clearAll} className="btn-outline">Clear filters</button>}
                <Link href="/rfq/" className="btn-bronze">Send a drawing <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          ) : s.view === 'list' ? (
            <div className="border-t border-line">{visible.map((it, n) => <ProductCard key={it.s} item={it} layout="list" reveal={n} />)}</div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {visible.map((it, n) => <ProductCard key={it.s} item={it} reveal={n} />)}
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-12 flex flex-wrap items-center justify-center gap-1" aria-label="Pagination">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} className="px-3 py-2 text-sm disabled:opacity-30">← Prev</button>
              {pageList(page, pages).map((n, i) =>
                n === '…' ? (
                  <span key={'e' + i} className="px-2 text-muted">…</span>
                ) : (
                  <button key={n} onClick={() => setPage(n)} aria-current={n === page ? 'page' : undefined} className={`h-10 min-w-10 px-2 text-sm tabular-nums ${n === page ? 'bg-ink text-white' : 'hover:bg-sand'}`}>
                    {n}
                  </button>
                )
              )}
              <button disabled={page === pages} onClick={() => setPage(page + 1)} className="px-3 py-2 text-sm disabled:opacity-30">Next →</button>
            </nav>
          )}
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[60] bg-ink/40 lg:hidden" onClick={() => setDrawer(false)}>
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-paper" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="eyebrow">Filters</p>
              <button onClick={() => setDrawer(false)} aria-label="Close filters"><Close /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5">{filters}</div>
            <div className="flex gap-3 border-t border-line p-4">
              <button onClick={clearAll} className="btn-outline flex-1">Clear</button>
              <button onClick={() => setDrawer(false)} className="btn-dark flex-1">Show {total}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function pageList(cur, total) {
  const out = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - cur) <= 1) out.push(i);
    else if (out[out.length - 1] !== '…') out.push('…');
  }
  return out;
}
