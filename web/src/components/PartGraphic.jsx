/**
 * Isometric line-art of sheet-metal parts, used wherever a product has no photo yet.
 * Pure SVG, no hooks — renders in server and client components alike.
 * The shape comes from the product's `shape` column (or its category); hole patterns
 * vary with the SKU so a page of 24 products does not look like 24 copies.
 */
const C = 0.8660254;
const iso = (x, y, z) => [C * (x - y), 0.5 * (x + y) - z];

function hash(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PALETTES = {
  ms: { top: '#d3d0cb', hi: '#e6e4e0', left: '#a7a39d', right: '#8c8882', edge: '#5f5b55' },
  ss: { top: '#e3e5e7', hi: '#f4f5f6', left: '#babec2', right: '#9ea3a8', edge: '#6b7075' },
  zinc: { top: '#e0dccf', hi: '#f0ede3', left: '#bdb6a4', right: '#a29a87', edge: '#6e6756' },
  dark: { top: '#57534f', hi: '#6c6864', left: '#3b3835', right: '#2e2c2a', edge: '#1c1b1a' },
  bronze: { top: '#b88a63', hi: '#cfa47f', left: '#8b5e3c', right: '#734b2e', edge: '#4a2f1b' },
};

export function paletteFor(material = '', finish = '') {
  const f = finish.toLowerCase();
  const m = material.toLowerCase();
  if (f.includes('powder') || f.includes('black')) return 'dark';
  if (f.includes('zinc')) return 'zinc';
  if (m.includes('stainless') || m.includes('ss')) return 'ss';
  return 'ms';
}

const CATEGORY_SHAPES = {
  brackets: ['bracket-l', 'bracket-u', 'bracket-z'],
  'laser-cut-parts': ['plate', 'flange', 'plate'],
  'press-components': ['washer', 'clip', 'washer'],
  'welded-assemblies': ['frame'],
  'sheet-metal-fabrication': ['channel', 'tray'],
  'plated-finished-parts': ['bracket-l', 'plate', 'clip'],
};

const rectPath = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const circlePath = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const slotPath = (cx, cy, len, r) =>
  `M${cx - len / 2} ${cy - r}h${len}a${r} ${r} 0 0 1 0 ${2 * r}h${-len}a${r} ${r} 0 0 1 0 ${-2 * r}Z`;

class Scene {
  constructor(pal, gid) {
    this.p = pal;
    this.gid = gid;
    this.els = [];
    this.pts = [];
    this.k = 0;
  }
  face(d, m, fill) {
    this.els.push(
      <path
        key={this.k++}
        d={d}
        transform={`matrix(${m.join(' ')})`}
        fill={fill}
        fillRule="evenodd"
        stroke={this.p.edge}
        strokeOpacity="0.55"
        strokeWidth="0.75"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    );
  }
  /** Axis-aligned box. holes: { top: [...], left: [...], right: [...] } in face-local coords. */
  box(x, y, z, w, d, h, holes = {}) {
    for (const [a, b, c] of [[x, y, z], [x + w, y, z], [x, y + d, z], [x + w, y + d, z]]) {
      this.pts.push(iso(a, b, c), iso(a, b, c + h));
    }
    const holePaths = (list = []) => list.map((o) => (o.len ? slotPath(o.x, o.y, o.len, o.r) : circlePath(o.x, o.y, o.r))).join('');
    // left-visible face (y = y + d), local u = x, v = z
    const Y = y + d;
    this.face(rectPath(x, z, w, h) + holePaths(holes.left), [C, 0.5, 0, -1, -C * Y, 0.5 * Y], this.p.left);
    // right-visible face (x = x + w), local u = y, v = z
    const X = x + w;
    this.face(rectPath(y, z, d, h) + holePaths(holes.right), [-C, 0.5, 0, -1, C * X, 0.5 * X], this.p.right);
    // top face (z = z + h), local u = x, v = y
    const Z = z + h;
    this.face(rectPath(x, y, w, d) + holePaths(holes.top), [C, 0.5, -C, 0.5, 0, -Z], `url(#${this.gid})`);
  }
  /** Disc / washer lying flat, centred at (cx, cy). */
  disc(cx, cy, z, R, T, inner = 0, bolts = 0, boltR = 0) {
    const rx = 1.2247449 * R;
    const ry = 0.7071068 * R;
    const [tx, ty] = iso(cx, cy, z + T);
    const [, by] = iso(cx, cy, z);
    this.pts.push([tx - rx, ty - ry], [tx + rx, by + ry]);
    this.els.push(
      <path
        key={this.k++}
        d={`M${tx - rx} ${ty}L${tx - rx} ${by}A${rx} ${ry} 0 0 0 ${tx + rx} ${by}L${tx + rx} ${ty}Z`}
        fill={this.p.left}
        stroke={this.p.edge}
        strokeOpacity="0.55"
        strokeWidth="0.75"
      />
    );
    let d = circlePath(cx, cy, R);
    if (inner) d += circlePath(cx, cy, inner);
    for (let i = 0; i < bolts; i++) {
      const a = (i / bolts) * Math.PI * 2 + Math.PI / 4;
      const br = (R + inner) / 2 + (R - inner) * 0.08;
      d += circlePath(cx + Math.cos(a) * br, cy + Math.sin(a) * br, boltR);
    }
    this.face(d, [C, 0.5, -C, 0.5, 0, -(z + T)], `url(#${this.gid})`);
    if (inner) {
      // inner wall of the bore, visible through the hole
      const ir = 1.2247449 * inner;
      const iry = 0.7071068 * inner;
      this.els.push(
        <path
          key={this.k++}
          d={`M${tx - ir} ${ty}A${ir} ${iry} 0 0 1 ${tx + ir} ${ty}L${tx + ir} ${ty + T * 0.9}A${ir} ${iry} 0 0 0 ${tx - ir} ${ty + T * 0.9}Z`}
          fill={this.p.right}
          opacity="0.9"
        />
      );
    }
  }
}

function holeRow(n, len, at, r, margin = 14) {
  if (n <= 1) return [{ x: len / 2, y: at, r }];
  const step = (len - margin * 2) / (n - 1);
  return Array.from({ length: n }, (_, i) => ({ x: margin + i * step, y: at, r }));
}

function build(shape, s, h) {
  const v = (n) => (h >>> (n * 3)) % 3; // small deterministic variations
  switch (shape) {
    case 'bracket-l': {
      const W = 110, D = 70, H = 80, T = 6;
      const nh = 2 + v(1);
      s.box(0, 0, 0, W, T, H, { left: holeRow(nh, W, H * 0.62, 5.5).concat(v(2) === 2 ? [{ x: W / 2, y: H * 0.3, len: 26, r: 4.5 }] : []) });
      s.box(0, T, 0, W, D, T, { top: holeRow(nh, W, D * 0.6, 5.5) });
      break;
    }
    case 'bracket-u': {
      const W = 100, D = 70, H = 70, T = 6;
      const side = [{ x: D * 0.5, y: H * 0.65, r: 6 }].concat(v(1) ? [{ x: D * 0.5, y: H * 0.32, r: 4 }] : []);
      s.box(0, 0, 0, T, D, H, { right: side });
      s.box(T, 0, 0, W - 2 * T, D, T, { top: v(2) === 1 ? [{ x: (W - 2 * T) / 2 + T, y: D / 2, len: 30, r: 5 }] : holeRow(2, W - 2 * T, D / 2, 5, 18).map((o) => ({ ...o, x: o.x + T })) });
      s.box(W - T, 0, 0, T, D, H, { right: side });
      break;
    }
    case 'bracket-z': {
      const W = 90, T = 6;
      s.box(0, 0, 60, W, 50, T, { top: holeRow(2, W, 30, 5) });
      s.box(0, 50, 0, W, T, 66, {});
      s.box(0, 50 + T, 0, W, 50, T, { top: holeRow(2 + v(1), W, 28, 5) });
      break;
    }
    case 'plate': {
      const W = 140, D = 96, T = 8;
      const r = 6;
      const top = [
        { x: 16, y: 16, r }, { x: W - 16, y: 16, r }, { x: 16, y: D - 16, r }, { x: W - 16, y: D - 16, r },
      ];
      if (v(1) === 0) top.push({ x: W / 2, y: D / 2, r: 18 });
      if (v(1) === 1) top.push({ x: W / 2, y: D / 2, len: 50, r: 7 });
      if (v(1) === 2) top.push({ x: W / 2 - 22, y: D / 2, r: 9 }, { x: W / 2 + 22, y: D / 2, r: 9 });
      s.box(0, 0, 0, W, D, T, { top });
      break;
    }
    case 'flange':
      s.disc(0, 0, 0, 62, 10, 22 + v(1) * 4, 4 + v(2) * 2, 5.5);
      break;
    case 'washer':
      s.disc(0, 0, 0, 52, 6, 18 + v(1) * 6, v(2) === 2 ? 3 : 0, 4.5);
      break;
    case 'clip': {
      const W = 60, T = 4;
      s.box(0, 0, 0, W, 34, T, { top: [{ x: W / 2, y: 17, r: 5 }] });
      s.box(0, 34, 0, W, T, 44, {});
      s.box(0, 34 + T, 40, W, 30, T, { top: v(1) ? [{ x: W / 2, y: 14, len: 20, r: 4 }] : [] });
      break;
    }
    case 'channel': {
      const L = 170, W = 70, H = 40, T = 4;
      const slots = Array.from({ length: 4 }, (_, i) => ({ x: W / 2, y: 26 + i * 40, len: 18, r: 4 }));
      s.box(0, 0, 0, T, L, H, {});
      s.box(T, 0, 0, W - 2 * T, L, T, { top: slots.map((o) => ({ ...o, x: (W - 2 * T) / 2 + T })) });
      s.box(W - T, 0, 0, T, L, H, { right: holeRow(3 + v(1), L, H * 0.6, 4, 22) });
      break;
    }
    case 'tray': {
      const W = 130, D = 90, H = 34, T = 4;
      s.box(0, 0, 0, W, T, H, {});
      s.box(0, T, 0, T, D - 2 * T, H, {});
      s.box(T, T, 0, W - 2 * T, D - 2 * T, T, { top: v(1) === 1 ? holeRow(4, W - 2 * T, (D - 2 * T) / 2, 4, 20) : [] });
      s.box(W - T, T, 0, T, D - 2 * T, H, { right: [{ x: (D - 2 * T) / 2, y: H * 0.55, len: 24, r: 5 }] });
      s.box(0, D - T, 0, W, T, H, { left: [{ x: W / 2, y: H * 0.55, len: 34, r: 5 }] });
      break;
    }
    case 'frame': {
      const W = 120, D = 80, H = 90, t = 9;
      s.box(0, 0, 0, t, t, H);
      s.box(W - t, 0, 0, t, t, H);
      s.box(0, D - t, 0, t, t, H);
      s.box(t, 0, H - t, W - 2 * t, t, t);
      s.box(0, t, H - t, t, D - 2 * t, t);
      if (v(1) !== 0) s.box(t, 0, 22, W - 2 * t, t, t);
      s.box(W - t, D - t, 0, t, t, H);
      s.box(W - t, t, H - t, t, D - 2 * t, t, { right: [] });
      s.box(t, D - t, H - t, W - 2 * t, t, t);
      if (v(1) !== 0) s.box(t, D - t, 22, W - 2 * t, t, t);
      if (v(2) === 1) s.box(W - t, t, 22, t, D - 2 * t, t);
      break;
    }
    default:
      return build('plate', s, h);
  }
}

export default function PartGraphic({ shape, category, seed = '', material, finish, palette, className = '', title }) {
  const h = hash(seed);
  const options = CATEGORY_SHAPES[category] || ['plate'];
  const sh = shape || options[h % options.length];
  const palKey = palette || paletteFor(material, finish);
  const p = PALETTES[palKey] || PALETTES.ms;
  const gid = `pg-${palKey}`;
  const s = new Scene(p, gid);
  build(sh, s, h);

  const xs = s.pts.map((q) => q[0]);
  const ys = s.pts.map((q) => q[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = maxX - minX, ht = maxY - minY;
  const pad = Math.max(w, ht) * 0.14;
  const vb = [minX - pad, minY - pad, w + pad * 2, ht + pad * 2.4];

  return (
    <svg viewBox={vb.join(' ')} className={className} role="img" aria-label={title || 'Part illustration'} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.hi} />
          <stop offset="1" stopColor={p.top} />
        </linearGradient>
      </defs>
      <ellipse cx={(minX + maxX) / 2} cy={maxY + pad * 0.35} rx={w * 0.46} ry={Math.max(4, w * 0.06)} fill="#000" opacity="0.08" />
      {s.els}
    </svg>
  );
}
