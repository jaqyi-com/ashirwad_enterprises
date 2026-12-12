'use client';
import Link from 'next/link';
import { useState } from 'react';
import PartGraphic from './PartGraphic';
import { useRfq } from './RfqProvider';
import { ArrowRight, Check, Mail, Minus, Plus, Trash, Upload, Whatsapp } from './Icons';
import { site as siteConfig } from '@/lib/site';
import { useCompany } from './CompanyProvider';

const MAX_FILES = 5;
const MAX_MB = 10;
const ACCEPT = '.pdf,.dxf,.dwg,.step,.stp,.igs,.iges,.jpg,.jpeg,.png,.xlsx,.xls,.csv,.zip';

function buildText(form, items) {
  const lines = [`RFQ from ${form.name}${form.company ? ` (${form.company})` : ''}`];
  if (items.length) {
    lines.push('', 'Items:');
    items.forEach((it, n) => lines.push(`${n + 1}. ${it.name} [${it.sku}] — qty ${it.qty}${it.note ? ` — ${it.note}` : ''}`));
  }
  if (form.message) lines.push('', form.message);
  lines.push('', `Phone: ${form.phone}`, `Email: ${form.email}`);
  if (form.city) lines.push(`City: ${form.city}`);
  if (form.gstin) lines.push(`GSTIN: ${form.gstin}`);
  return lines.join('\n');
}

export default function EnquiryForm({ withItems = true }) {
  const company = useCompany();
  const site = { ...siteConfig, ...company, rfqEndpoint: siteConfig.rfqEndpoint, url: siteConfig.url, name: company.name || siteConfig.name };
  const rfq = useRfq();
  const items = withItems ? rfq.items : [];
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', city: '', gstin: '', message: '', website: '' });
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [status, setStatus] = useState({ state: 'idle' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const addFiles = (list) => {
    setFileError('');
    const next = [...files];
    for (const f of list) {
      if (next.length >= MAX_FILES) { setFileError(`Up to ${MAX_FILES} files.`); break; }
      if (f.size > MAX_MB * 1024 * 1024) { setFileError(`${f.name} is larger than ${MAX_MB} MB.`); continue; }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setFiles(next);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (withItems && !items.length && !files.length && !form.message.trim()) {
      setStatus({ state: 'error', message: 'Add products from the catalogue, upload a drawing, or describe what you need.' });
      return;
    }
    if (!site.rfqEndpoint) {
      setStatus({ state: 'offline' });
      return;
    }
    setStatus({ state: 'sending' });
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('kind', withItems ? 'rfq' : 'contact');
    fd.append('items', JSON.stringify(items.map(({ sku, name, qty, note }) => ({ sku, name, qty, note }))));
    fd.append('page', window.location.href);
    files.forEach((f) => fd.append('files', f));
    try {
      const res = await fetch(site.rfqEndpoint, { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Server error ${res.status}`);
      setStatus({ state: 'done', ref: data.reference });
      if (withItems) rfq.clear();
      setFiles([]);
    } catch (err) {
      setStatus({ state: 'error', message: `Could not send: ${err.message}. Please try again, or use WhatsApp / email below.` });
    }
  };

  const text = buildText(form, items);
  const fallback = (
    <div className="flex flex-wrap gap-3">
      {site.whatsapp && (
        <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" className="btn bg-[#1f9d55] text-white hover:bg-[#188046]">
          <Whatsapp /> Send on WhatsApp
        </a>
      )}
      {site.email && (
        <a href={`mailto:${site.email}?subject=${encodeURIComponent('RFQ — ' + (form.company || form.name))}&body=${encodeURIComponent(text)}`} className="btn-outline">
          <Mail /> Send by email
        </a>
      )}
      {!site.whatsapp && !site.email && <p className="text-sm">{site.phone ? `Call us on ${site.phone}.` : 'Contact details will be added soon.'}</p>}
    </div>
  );

  if (status.state === 'done') {
    return (
      <div className="bg-sand p-10 text-center md:p-16">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-bronze text-white"><Check className="h-7 w-7" /></span>
        <h2 className="display mt-6 text-4xl">Enquiry received</h2>
        {status.ref && <p className="mt-3 text-sm text-muted">Reference: <strong className="text-ink">{status.ref}</strong></p>}
        <p className="mx-auto mt-4 max-w-md text-muted">Thank you. Our team will review it and get back to you, usually within one working day.</p>
        <Link href="/products/" className="btn-dark mt-8">Back to catalogue</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-10">
        {withItems && (
          <section>
            <div className="flex items-end justify-between border-b border-ink pb-3">
              <h2 className="eyebrow">Products ({items.length})</h2>
              {items.length > 0 && <button type="button" onClick={rfq.clear} className="text-xs text-muted hover:text-bronze">Clear list</button>}
            </div>
            {!rfq.ready ? (
              <div className="h-24" />
            ) : items.length === 0 ? (
              <div className="bg-sand px-6 py-10 text-center text-sm text-muted">
                Your RFQ list is empty. <Link href="/products/" className="font-medium text-ink link-u">Browse the catalogue</Link> and press + on any product — or just upload a drawing.
              </div>
            ) : (
              <ul>
                {items.map((it) => (
                  <li key={it.sku} className="grid grid-cols-[64px_1fr_auto] items-start gap-4 border-b border-line py-4">
                    <Link href={`/products/${it.slug}/`} className="grid h-16 w-16 place-items-center bg-sand p-1.5">
                      <PartGraphic shape={it.shape} category={it.category} seed={it.sku} material={it.material} finish={it.finish} className="h-full w-full" />
                    </Link>
                    <div className="min-w-0">
                      <Link href={`/products/${it.slug}/`} className="block truncate font-medium hover:text-bronze">{it.name}</Link>
                      <p className="text-xs text-muted">{it.sku}</p>
                      <input value={it.note} onChange={(e) => rfq.update(it.sku, { note: e.target.value })} placeholder="Note (material, finish, drawing rev…)" className="mt-2 w-full border-b border-transparent bg-transparent py-1 text-sm outline-none placeholder:text-muted/60 hover:border-line focus:border-bronze" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center border border-line">
                        <button type="button" onClick={() => rfq.update(it.sku, { qty: Math.max(1, it.qty - 10) })} className="p-2 hover:bg-sand" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                        <input type="number" min="1" value={it.qty} onChange={(e) => rfq.update(it.sku, { qty: Math.max(1, parseInt(e.target.value, 10) || 1) })} className="w-16 bg-transparent text-center text-sm tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" aria-label={`Quantity for ${it.name}`} />
                        <button type="button" onClick={() => rfq.update(it.sku, { qty: it.qty + 10 })} className="p-2 hover:bg-sand" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <button type="button" onClick={() => rfq.remove(it.sku)} className="inline-flex items-center gap-1 text-xs text-muted hover:text-bronze"><Trash className="h-3.5 w-3.5" /> Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section>
          <h2 className="eyebrow border-b border-ink pb-3">Drawings &amp; files</h2>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
            className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-ink/30 bg-white/40 px-6 py-10 text-center hover:border-bronze hover:bg-white/70"
          >
            <Upload className="h-7 w-7 text-bronze" />
            <span className="text-sm font-medium">Drop files here or click to upload</span>
            <span className="text-xs text-muted">PDF, DXF, DWG, STEP, images or Excel — up to {MAX_FILES} files, {MAX_MB} MB each</span>
            <input type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          </label>
          {fileError && <p className="mt-2 text-sm text-red-700">{fileError}</p>}
          {files.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {files.map((f) => (
                <li key={f.name + f.size} className="flex items-center justify-between bg-sand px-3 py-2">
                  <span className="truncate">{f.name} <span className="text-xs text-muted">({(f.size / 1024 / 1024).toFixed(1)} MB)</span></span>
                  <button type="button" onClick={() => setFiles(files.filter((x) => x !== f))} aria-label={`Remove ${f.name}`} className="text-muted hover:text-bronze"><Trash className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="lg:sticky lg:top-24 lg:self-start">
        <div className="bg-sand p-6 md:p-8">
          <h2 className="eyebrow">Your details</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="name">Name *</label><input id="name" required value={form.name} onChange={set('name')} className="field" autoComplete="name" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="company">Company</label><input id="company" value={form.company} onChange={set('company')} className="field" autoComplete="organization" /></div>
            <div><label className="label" htmlFor="phone">Phone *</label><input id="phone" required type="tel" pattern="[0-9+()\-\s]{8,}" value={form.phone} onChange={set('phone')} className="field" autoComplete="tel" placeholder="+91" /></div>
            <div><label className="label" htmlFor="email">Email *</label><input id="email" required type="email" value={form.email} onChange={set('email')} className="field" autoComplete="email" /></div>
            <div><label className="label" htmlFor="city">City</label><input id="city" value={form.city} onChange={set('city')} className="field" autoComplete="address-level2" /></div>
            <div><label className="label" htmlFor="gstin">GSTIN</label><input id="gstin" value={form.gstin} onChange={(e) => setForm((f) => ({ ...f, gstin: e.target.value.toUpperCase() }))} pattern="[0-9A-Z]{15}" title="15-character GSTIN" className="field uppercase" /></div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="message">{withItems ? 'Requirements' : 'Message *'}</label>
              <textarea id="message" required={!withItems} rows={4} value={form.message} onChange={set('message')} className="field resize-y" placeholder={withItems ? 'Material, thickness, finish, delivery date, annual volume…' : 'How can we help?'} />
            </div>
            {/* honeypot — hidden from people, bots fill it */}
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} name="website" className="hidden" aria-hidden="true" />
          </div>

          {status.state === 'error' && <p className="mt-4 bg-red-50 p-3 text-sm text-red-800">{status.message}</p>}
          {status.state === 'offline' ? (
            <div className="mt-6 space-y-3">
              <p className="text-sm text-muted">Online submission is not switched on yet. Send this enquiry directly{files.length ? ' (attach your drawings in the chat or email)' : ''}:</p>
              {fallback}
            </div>
          ) : (
            <button type="submit" disabled={status.state === 'sending'} className="btn-bronze mt-6 w-full !py-4">
              {status.state === 'sending' ? 'Sending…' : <>{withItems ? 'Send RFQ' : 'Send message'} <ArrowRight className="h-4 w-4" /></>}
            </button>
          )}
          <p className="mt-4 text-xs leading-relaxed text-muted">We use your details only to reply to this enquiry.</p>
        </div>
        {status.state !== 'offline' && (site.whatsapp || site.email) && (
          <div className="mt-4 text-sm">
            <p className="mb-3 text-muted">Prefer to talk?</p>
            {fallback}
          </div>
        )}
      </section>
    </form>
  );
}
