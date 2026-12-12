// Client-side search over public/catalog-index.json. Fast enough for several thousand items.
let cache = null;
export function loadIndex() {
  if (!cache) {
    cache = fetch('/catalog-index.json')
      .then((r) => {
        if (!r.ok) throw new Error('index ' + r.status);
        return r.json();
      })
      .then((items) => items.map((x) => ({ ...x, _t: [x.s, x.n, x.m, x.f, x.t, x.d, x.c, ...(x.p || []), ...(x.g || [])].join(' ').toLowerCase() })))
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache;
}

export const tokens = (q) => q.toLowerCase().replace(/[×x*]/g, ' ').split(/\s+/).filter(Boolean);

/** Every token must match somewhere; SKU / name matches rank first. */
export function search(items, q) {
  const ts = tokens(q);
  if (!ts.length) return items;
  const out = [];
  for (const it of items) {
    let score = 0;
    let ok = true;
    const name = it.n.toLowerCase();
    const sku = it.s.toLowerCase();
    for (const t of ts) {
      if (!it._t.includes(t)) { ok = false; break; }
      if (sku === t) score += 100;
      else if (sku.includes(t)) score += 30;
      if (name.startsWith(t)) score += 12;
      else if (name.includes(t)) score += 6;
    }
    if (ok) out.push([score, it]);
  }
  return out.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
