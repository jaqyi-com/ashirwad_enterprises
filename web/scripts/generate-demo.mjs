/**
 * Writes DEMO products to data/products.csv so the site can be previewed / load-tested.
 * Every SKU starts with "DEMO-" and the site shows a "sample catalogue" notice while they are present.
 * Replace data/products.csv with your real product list before going live.
 *
 *   node scripts/generate-demo.mjs 36     # small preview set (default)
 *   node scripts/generate-demo.mjs 1200   # full-size load test
 */
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const n = Number(process.argv[2]) || 36;

const kinds = {
  brackets: { names: ['L-Bracket', 'Z-Bracket', 'U-Mounting Bracket', 'Angle Support Bracket', 'Gusset Bracket', 'Hinge Mount Bracket'], process: 'Laser cutting|Bending|Welding', shapes: ['bracket-l', 'bracket-u'] },
  'laser-cut-parts': { names: ['Base Plate', 'Gusset Plate', 'Flange Plate', 'Spacer Plate', 'Profile Cut Plate', 'Slotted Plate'], process: 'Laser cutting|Deburring', shapes: ['plate', 'flange'] },
  'press-components': { names: ['Pressed Washer', 'Pierced Strip', 'Formed Clip', 'Blanked Disc', 'Pressed Cover Plate', 'Formed Clamp'], process: 'Blanking|Piercing|Forming', shapes: ['washer', 'clip'] },
  'welded-assemblies': { names: ['Welded Frame', 'Support Stand Assembly', 'Welded Bracket Assembly', 'Mounting Frame', 'Box Section Assembly', 'Base Frame'], process: 'Laser cutting|Welding|Grinding', shapes: ['frame'] },
  'sheet-metal-fabrication': { names: ['Cable Tray Section', 'Channel Section', 'Cover Panel', 'Folded Tray', 'Guard Cover', 'Box Fabrication'], process: 'Laser cutting|Bending', shapes: ['channel', 'tray'] },
  'plated-finished-parts': { names: ['Zinc Plated Bracket', 'Zinc Plated Plate', 'Plated Clamp', 'Plated Strip', 'Plated Mount', 'Plated Washer Plate'], process: 'Laser cutting|Zinc plating', shapes: ['bracket-l', 'plate'] },
};
const materials = ['Mild Steel (MS)', 'Stainless Steel 304', 'Galvanised Iron (GI)', 'CRCA', 'HR Sheet'];
const finishes = ['Zinc plated', 'Powder coated', 'Raw / mill', 'Black oxide', 'Primer coated'];
const thick = ['1.2 mm', '1.6 mm', '2 mm', '3 mm', '4 mm', '5 mm', '6 mm', '8 mm', '10 mm'];
const cats = Object.keys(kinds);

const rows = [];
for (let i = 0; i < n; i++) {
  const cat = cats[i % cats.length];
  const k = kinds[cat];
  const base = k.names[Math.floor(i / cats.length) % k.names.length];
  const material = materials[(i * 7) % materials.length];
  const finish = cat === 'plated-finished-parts' ? 'Zinc plated' : finishes[(i * 3) % finishes.length];
  const t = thick[(i * 5) % thick.length];
  const a = 40 + ((i * 37) % 260);
  const b = 30 + ((i * 53) % 180);
  rows.push({
    sku: `DEMO-${String(i + 1).padStart(4, '0')}`,
    name: `${base} ${a}×${b}`,
    category: cat,
    material,
    thickness: t,
    finish,
    process: k.process,
    dimensions: `${a} × ${b} mm`,
    weight: `${(a * b * parseFloat(t) * 7.85e-6).toFixed(2)} kg`,
    description: `Sample product for preview only. ${base} in ${material}, ${t} thick, ${finish.toLowerCase().replace(/ finish$/, '')} finish. Made to drawing; dimensions, hole pattern and finish can be customised.`,
    image: '',
    shape: k.shapes[Math.floor(i / cats.length) % k.shapes.length],
    featured: i < 10 ? 'yes' : '',
    tags: `${cat.replace(/-/g, ' ')}|${material.split(' ')[0].toLowerCase()}`,
  });
}
fs.writeFileSync(path.join(root, 'data/products.csv'), Papa.unparse(rows));
console.log(`Wrote ${n} DEMO products to data/products.csv`);
