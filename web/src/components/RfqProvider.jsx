'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * The "RFQ list" works like a shopping cart without prices: buyers collect products,
 * set quantities and send one enquiry. Stored in localStorage so it survives page loads.
 */
const KEY = 'ashirwad-rfq-v1';
const Ctx = createContext(null);

export function RfqProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) setItems(saved);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const add = useCallback((p, qty = 1) => {
    setItems((list) => {
      const i = list.findIndex((x) => x.sku === p.sku);
      if (i >= 0) {
        const next = [...list];
        next[i] = { ...next[i], qty: next[i].qty + qty };
        return next;
      }
      return [...list, { sku: p.sku, slug: p.slug, name: p.name, category: p.category, material: p.material, finish: p.finish, shape: p.shape, qty, note: '' }];
    });
    setToast(p.name);
  }, []);
  const update = useCallback((sku, patch) => setItems((l) => l.map((x) => (x.sku === sku ? { ...x, ...patch } : x))), []);
  const remove = useCallback((sku) => setItems((l) => l.filter((x) => x.sku !== sku)), []);
  const clear = useCallback(() => setItems([]), []);
  const has = useCallback((sku) => items.some((x) => x.sku === sku), [items]);

  const value = useMemo(() => ({ items, ready, add, update, remove, clear, has, count: items.length }), [items, ready, add, update, remove, clear, has]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {toast && (
          <div className="pointer-events-auto flex items-center gap-4 bg-ink px-5 py-3 text-sm text-paper shadow-xl animate-[rise_.25s_ease-out]">
            <span className="max-w-[60vw] truncate">Added to RFQ list: {toast}</span>
            <a href="/rfq/" className="shrink-0 font-medium text-bronze-200 underline underline-offset-4">View list</a>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

export const useRfq = () => useContext(Ctx);
