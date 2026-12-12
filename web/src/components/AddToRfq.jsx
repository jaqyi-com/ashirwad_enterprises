'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRfq } from './RfqProvider';
import { Check, Minus, Plus, Whatsapp, ArrowRight } from './Icons';
import { site as siteConfig } from '@/lib/site';
import { useCompany } from './CompanyProvider';

export default function AddToRfq({ product }) {
  const company = useCompany();
  const site = { ...siteConfig, ...company, rfqEndpoint: siteConfig.rfqEndpoint, url: siteConfig.url, name: company.name || siteConfig.name };
  const { add, has, ready } = useRfq();
  const [qty, setQty] = useState(100);
  const inList = ready && has(product.sku);
  const waText = encodeURIComponent(`Hello ${site.name}, I would like a quote for:\n${product.name} (SKU ${product.sku})\nQuantity: ${qty}\n\n${site.url}/products/${product.slug}/`);

  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex items-center border border-ink/30">
          <button onClick={() => setQty((q) => Math.max(1, q - (q > 100 ? 50 : 10)))} className="grid h-12 w-11 place-items-center hover:bg-sand" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
          <input
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="h-12 w-20 bg-transparent text-center tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            aria-label="Quantity (pieces)"
          />
          <button onClick={() => setQty((q) => q + (q >= 100 ? 50 : 10))} className="grid h-12 w-11 place-items-center hover:bg-sand" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
        </div>
        <button onClick={() => add(product, qty)} className="btn-bronze flex-1 sm:flex-none">
          {inList ? <><Check className="h-4 w-4" /> Add {qty} more to RFQ</> : <><Plus className="h-4 w-4" /> Add to RFQ list</>}
        </button>
      </div>
      <p className="text-xs text-muted">Quantity in pieces. Prices are quoted per order based on quantity, material and finish.</p>
      <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2 text-sm">
        {inList && <Link href="/rfq/" className="inline-flex items-center gap-2 font-medium link-u">Review RFQ list <ArrowRight className="h-4 w-4" /></Link>}
        {site.whatsapp && (
          <a href={`https://wa.me/${site.whatsapp}?text=${waText}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 font-medium hover:text-bronze">
            <Whatsapp className="h-4 w-4 text-[#25D366]" /> Ask on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
