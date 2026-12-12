/**
 * Builds the product catalogue from data/products.csv + data/categories.csv.
 *
 *   data/products.csv  -> src/data/catalog.json
 *
 * This local catalogue is the FALLBACK. When IMS_API_URL is set, products come live from the
 * Ashirwad Internal System (see src/lib/catalog.js) and this file is used only if the API is down.
 *
 * Run automatically before `npm run dev` and `npm run build`. Errors stop the build;
 * warnings are printed but do not.
 */
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/^﻿/, '');
const parse = (f) => {
  const res = Papa.parse(read(f), { header: true, skipEmptyLines: 'greedy', transformHeader: (h) => h.trim().toLowerCase() });
  if (res.errors.length) {
    for (const e of res.errors) console.error(`${f} row ${e.row + 2}: ${e.message}`);
    process.exit(1);
  }
  return res.data.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, (v ?? '').trim()])));
};

export const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

const categories = parse('data/categories.csv')
  .map((c) => ({ ...c, order: Number(c.order) || 99 }))
  .sort((a, b) => a.order - b.order);
const catBySlug = new Map(categories.map((c) => [c.slug, c]));
const catByName = new Map(categories.map((c) => [c.name.toLowerCase(), c]));

const rows = parse('data/products.csv');
const errors = [];
const warnings = [];
const seenSku = new Set();
const seenSlug = new Map();
const products = [];

rows.forEach((r, i) => {
  const line = i + 2;
  if (!r.sku || !r.name || !r.category) {
    errors.push(`products.csv line ${line}: sku, name and category are required`);
    return;
  }
  const key = r.sku.toUpperCase();
  if (seenSku.has(key)) {
    errors.push(`products.csv line ${line}: duplicate SKU "${r.sku}"`);
    return;
  }
  seenSku.add(key);
  const cat = catBySlug.get(r.category) || catByName.get(r.category.toLowerCase());
  if (!cat) {
    errors.push(`products.csv line ${line}: unknown category "${r.category}" (add it to data/categories.csv)`);
    return;
  }
  let slug = slugify(`${r.name}-${r.sku}`);
  if (seenSlug.has(slug)) slug = `${slug}-${line}`;
  seenSlug.set(slug, true);
  if (r.image && !/^(https?:)?\//.test(r.image)) warnings.push(`line ${line}: image "${r.image}" should start with / (e.g. /products/abc.jpg)`);

  products.push({
    sku: r.sku,
    slug,
    name: r.name,
    category: cat.slug,
    material: r.material,
    thickness: r.thickness,
    finish: r.finish,
    process: r.process ? r.process.split('|').map((s) => s.trim()).filter(Boolean) : [],
    dimensions: r.dimensions,
    weight: r.weight,
    description: r.description,
    image: r.image,
    shape: r.shape,
    featured: /^(1|y|yes|true)$/i.test(r.featured),
    tags: r.tags ? r.tags.split('|').map((s) => s.trim()).filter(Boolean) : [],
    demo: /^DEMO-/i.test(r.sku),
  });
});

if (errors.length) {
  errors.forEach((e) => console.error('✖ ' + e));
  console.error(`\nCatalogue build failed with ${errors.length} error(s).`);
  process.exit(1);
}
warnings.forEach((w) => console.warn('⚠ ' + w));

const counts = Object.fromEntries(categories.map((c) => [c.slug, 0]));
products.forEach((p) => counts[p.category]++);
const facet = (k) => [...new Set(products.map((p) => p[k]).filter(Boolean))].sort();

const catalog = {
  generatedAt: new Date().toISOString(),
  isDemo: products.length > 0 && products.every((p) => p.demo),
  categories: categories.map((c) => ({ ...c, count: counts[c.slug] })),
  facets: { material: facet('material'), finish: facet('finish'), process: [...new Set(products.flatMap((p) => p.process))].sort() },
  products,
};

fs.mkdirSync(path.join(root, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/data/catalog.json'), JSON.stringify(catalog));

// The browser search index is served by src/app/catalog-index.json/route.js from the live catalogue.

console.log(`✔ Catalogue: ${products.length} products in ${categories.length} categories${catalog.isDemo ? ' (DEMO DATA)' : ''}`);
