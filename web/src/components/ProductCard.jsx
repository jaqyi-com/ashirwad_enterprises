'use client';
import Link from 'next/link';
import { useState } from 'react';
import PartGraphic from './PartGraphic';
import { Check, Plus } from './Icons';
import { useRfq } from './RfqProvider';

/** Accepts the compact index shape ({s,u,n,c,m,t,f,...}). */
export default function ProductCard({ item, layout = 'grid', size = 'md', reveal }) {
  const rv = reveal === undefined ? {} : { 'data-reveal': '', style: { '--d': `${(reveal % 5) * 70}ms` } };
  const { add, has, ready } = useRfq();
  const [broken, setBroken] = useState(false);
  const inList = ready && has(item.s);
  const product = { sku: item.s, slug: item.u, name: item.n, category: item.c, material: item.m, finish: item.f, shape: item.h };
  const media = item.i && !broken ? (
    <img src={item.i} alt={item.n} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]" />
  ) : (
    <PartGraphic shape={item.h} category={item.c} seed={item.s} material={item.m} finish={item.f} title={item.n} className="h-full w-full transition-transform duration-700 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.06] group-hover:-rotate-2" />
  );
  const addBtn = (
    <button
      onClick={(e) => {
        e.preventDefault();
        add(product);
      }}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-300 hover:scale-110 active:scale-90 ${inList ? 'bg-ink text-white' : 'bg-bronze text-white hover:bg-bronze-600'}`}
      aria-label={inList ? `${item.n} is in your RFQ list — add one more` : `Add ${item.n} to RFQ list`}
      title={inList ? 'In RFQ list' : 'Add to RFQ list'}
    >
      {inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
    </button>
  );

  if (layout === 'list') {
    return (
      <Link href={`/products/${item.u}/`} {...rv} className="group flex items-center gap-5 border-b border-line bg-transparent py-4 hover:bg-sand/60 sm:px-3">
        <div className="grid h-20 w-24 shrink-0 place-items-center bg-sand p-2">{media}</div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] uppercase tracking-wider text-muted">{item.s}</p>
          <h3 className="truncate font-medium group-hover:text-bronze">{item.n}</h3>
          <p className="mt-1 truncate text-sm text-muted">{[item.m, item.t, item.f].filter(Boolean).join(' · ')}</p>
        </div>
        <p className="hidden w-40 shrink-0 text-sm text-muted md:block">{item.d}</p>
        {addBtn}
      </Link>
    );
  }

  return (
    <Link href={`/products/${item.u}/`} {...rv} className="sheen group flex flex-col bg-sand transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_22px_44px_-26px_rgba(20,20,20,.5)]">
      <div className={`relative ${size === 'lg' ? 'aspect-[5/4]' : 'aspect-square'} p-6`}>{media}</div>
      <div className="mt-auto flex items-end justify-between gap-3 px-4 pb-4">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-muted">{item.s}</p>
          <h3 className="mt-0.5 line-clamp-2 text-[14px] font-medium leading-snug group-hover:text-bronze">{item.n}</h3>
          <p className="mt-1 truncate text-xs text-muted">{[item.m, item.t].filter(Boolean).join(' · ')}</p>
        </div>
        {addBtn}
      </div>
    </Link>
  );
}
