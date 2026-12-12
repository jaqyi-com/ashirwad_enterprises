// Server-side catalogue access.
//
// Source of truth: the Ashirwad Internal System (IMS) public API — GET {IMS_API_URL}/public/catalog,
// which lists only products ticked "Show on website" under their public names.
// Responses are cached for 60 s, so a product ticked in the IMS appears within about a minute.
//
// Fallback: if IMS_API_URL is not set, or the API is unreachable, the local catalogue built
// from data/products.csv is used, so the website never goes blank.
import localCatalog from '@/data/catalog.json';
import { site } from '@/lib/site';

export const REVALIDATE_SECONDS = 60;
const API = (process.env.IMS_API_URL || '').replace(/\/+$/, '');

export const slugify = (s = '') =>
  s.toLowerCase().normalize('NFKD').replace(/[\/&+,]/g, ' ').replace(/(\d)\s*[×x*]\s*(?=\d)/g, '$1 x ').replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

/** Picks a line-drawing for products without a photo, from words in the name. */
function guessShape(name = '') {
  const n = name.toLowerCase();
  if (/\bu[\s-]?(bkt|bracket)|channel|tray/.test(n)) return /tray/.test(n) ? 'tray' : 'bracket-u';
  if (/bracket|bkt|angle|mount/.test(n)) return 'bracket-l';
  if (/washer|nut|ring|disc/.test(n)) return 'washer';
  if (/flange|round/.test(n)) return 'flange';
  if (/frame|stand|assembly/.test(n)) return 'frame';
  if (/clip|clamp|z[\s-]?bkt/.test(n)) return 'clip';
  return 'plate';
}

const thumb = (url, w) => (typeof url === 'string' && /\/api\/products\/images\/[a-z0-9]+$/i.test(url) ? `${url}?w=${w}` : url);

// Website groups by part type, read from the public name. The IMS categories are
// accounting (HSN) groups such as "Miscellaneous/Unclassified", which mean nothing to a buyer.
const PART_GROUPS = [
  { slug: 'weld-nut-plates', name: 'Weld Nut Plates', short: 'Weld nut plates', test: /weld nut plate/i,
    description: 'Plates with weld nuts for bolted mounting. Made to drawing — ask for a quote on your size and thread.' },
  { slug: 'brackets', name: 'Brackets', short: 'Brackets', test: /bracket/i,
    description: 'L, U, Z and mounting brackets in a range of sizes. Made to drawing — ask for a quote on your size.' },
  { slug: 'plates', name: 'Plates', short: 'Plates', test: /plate/i,
    description: 'Mounting, base, switch and gusset plates. Made to drawing — ask for a quote on your size and hole pattern.' },
  { slug: 'strips', name: 'Strips', short: 'Strips', test: /strip/i,
    description: 'Flat, slotted, tapped and T-strips. Made to drawing — ask for a quote on your size.' },
  { slug: 'inserts', name: 'Inserts', short: 'Inserts', test: /insert/i,
    description: 'Sheet-metal inserts in a range of sizes. Made to drawing — ask for a quote on your size.' },
  { slug: 'washers', name: 'Washers', short: 'Washers', test: /washer/i,
    description: 'Washers in a range of sizes. Made to drawing — ask for a quote on your size.' },
  { slug: 'components', name: 'Other Components', short: 'Components', test: /hinge|clamp|cover|cage|spacer|stiffener|flange|support|clip|channel|angle|stay rod/i,
    description: 'Hinges, clamps, covers, spacers and other sheet-metal components. Made to drawing — ask for a quote.' },
];

function fromApi(data) {
  const imsName = new Map((data.categories || []).map((c) => [c.id, c.name]));
  const groups = new Map();
  const groupFor = (p) => {
    const g = PART_GROUPS.find((x) => x.test.test(p.name));
    if (g) return g;
    const raw = p.category ? imsName.get(p.category.id) || '' : '';
    const clean = raw && !/miscellaneous|unclassified/i.test(raw) ? raw.replace(/\s*\(.*?\)\s*/g, ' ').split('/')[0].trim() : '';
    return clean
      ? { slug: slugify(clean), name: clean, short: clean, description: `${clean} made by ${site.name}, ${site.city}. Ask for a quote on standard or custom sizes.` }
      : { slug: 'other', name: 'Other Products', short: 'Other', description: `More products from ${site.name}. Ask for a quote.` };
  };
  const category = (p) => {
    const g = groupFor(p);
    if (!groups.has(g.slug)) groups.set(g.slug, { slug: g.slug, name: g.name, short: g.short, description: g.description, count: 0 });
    groups.get(g.slug).count++;
    return g.slug;
  };

  const products = (data.products || []).map((p) => {
    const images = (p.images || []).filter(Boolean);
    return {
      id: p.id,
      sku: p.ref,
      slug: `${slugify(p.name)}-${p.ref.toLowerCase()}`,
      name: p.name,
      category: category(p),
      material: '',
      thickness: p.model3d?.thickness ? `${p.model3d.thickness} mm` : '',
      finish: p.finish || '',
      process: [],
      dimensions: '',
      weight: '',
      unit: p.unit || 'pcs',
      description: p.description || '',
      image: images[0] ? thumb(images[0], 800) : '',
      thumb: images[0] ? thumb(images[0], 480) : '',
      images: images.map((u) => thumb(u, 800)),
      shape: guessShape(p.name),
      model3d: p.model3d || null,
      featured: false,
      tags: [],
      demo: false,
      updatedAt: p.updatedAt,
    };
  });
  const order = [...PART_GROUPS.map((g) => g.slug)];
  const categories = [...groups.values()]
    .map((c) => ({ ...c, order: order.includes(c.slug) ? order.indexOf(c.slug) : c.slug === 'other' ? 999 : 500 }));
  return finish({ source: 'ims', categories, products });
}

function finish({ source, categories, products, isDemo = false }) {
  const facet = (k) => [...new Set(products.map((p) => p[k]).filter(Boolean))].sort();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return {
    source,
    isDemo,
    categories: categories.filter((c) => c.count > 0).sort((a, b) => a.order - b.order),
    products,
    facets: { material: facet('material'), finish: facet('finish'), process: [...new Set(products.flatMap((p) => p.process))].sort() },
    bySlug,
  };
}

let localCache;
const local = () =>
  (localCache ??= finish({
    source: 'csv',
    isDemo: localCatalog.isDemo,
    categories: localCatalog.categories,
    products: localCatalog.products.map((p) => ({ ...p, thumb: p.image, images: p.image ? [p.image] : [] })),
  }));

// One shared request per process for a short window: a page render calls getCatalog() from
// several places, and a build renders 1000+ pages. When the API is down, the failure is
// remembered for a minute so pages don't each wait for a timeout.
const memo = new Map(); // key → { at, ttl, promise }
function remember(key, ttlOk, ttlFail, load) {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.promise;
  const entry = { at: Date.now(), ttl: ttlOk, promise: null };
  entry.promise = load().catch((e) => {
    entry.ttl = ttlFail;
    throw e;
  });
  memo.set(key, entry);
  return entry.promise;
}
let lastWarn = 0;
const warn = (what, e) => {
  if (Date.now() - lastWarn < 60_000) return;
  lastWarn = Date.now();
  console.error(`[${what}] IMS API unavailable (${e.message}); using local fallback`);
};

/** The whole public catalogue. Cached for REVALIDATE_SECONDS; falls back to the CSV catalogue. */
export async function getCatalog() {
  if (!API) return local();
  try {
    const data = await remember('catalog', 10_000, 60_000, async () => {
      const res = await fetch(`${API}/public/catalog`, { next: { revalidate: REVALIDATE_SECONDS, tags: ['catalog'] }, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`catalog ${res.status}`);
      return res.json();
    });
    return fromApi(data);
  } catch (e) {
    warn('catalog', e);
    return local();
  }
}

/** Company contact details: the IMS company profile, with web/src/lib/site.js as fallback. */
export async function getCompany() {
  const base = {
    name: site.name, address: site.address, phone: site.phone, email: site.email,
    gstin: site.gstin, whatsapp: site.whatsapp, hours: site.hours, mapEmbedUrl: site.mapEmbedUrl,
  };
  if (!API) return base;
  try {
    const c = await remember('company', 10_000, 60_000, async () => {
      const res = await fetch(`${API}/public/company`, { next: { revalidate: 300, tags: ['company'] }, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`company ${res.status}`);
      return res.json();
    });
    const address = [c.addressLine1, c.addressLine2, [c.city, c.state].filter(Boolean).join(', '), c.pincode].filter(Boolean).join(', ');
    return {
      ...base,
      name: c.name || base.name,
      address: address || base.address,
      phone: c.phone || base.phone,
      email: c.email || base.email,
      gstin: c.gstin || base.gstin,
    };
  } catch (e) {
    warn('company', e);
    return base;
  }
}

export const toIndex = (p) => ({
  s: p.sku, u: p.slug, n: p.name, c: p.category, m: p.material, t: p.thickness, f: p.finish,
  p: p.process, d: p.dimensions, i: p.thumb || p.image || undefined, h: p.shape || undefined, g: p.tags,
});

export const featured = (cat, n = 10) => {
  const f = cat.products.filter((p) => p.featured);
  return (f.length ? f : cat.products.filter((p) => p.image).concat(cat.products.filter((p) => !p.image))).slice(0, n);
};
export const related = (cat, p, n = 4) => cat.products.filter((q) => q.category === p.category && q.slug !== p.slug).slice(0, n);
