// Small drafting kernel: tracks made of lines and arcs that can be measured, sampled and cut.

export const r2 = (v) => String(Math.round(v * 100) / 100).replace(/^(-?)0\./, '$1.');
export const pt = (x, y) => `${r2(x)} ${r2(y)}`;
const TAU = Math.PI * 2;

/** A track is a run of straight lines and circular arcs, addressed by distance along it. */
export class Track {
  /** cmds: ['L', x, y] or ['A', radius, sweep, x, y]; arcs are never longer than a half turn. */
  constructor(start, cmds, closed = false) {
    this.start = start;
    this.closed = closed;
    this.segs = [];
    let [x, y] = start;
    for (const c of closed ? [...cmds, ['L', ...start]] : cmds) {
      const [nx, ny] = c.slice(-2);
      if (c[0] === 'L') {
        const len = Math.hypot(nx - x, ny - y);
        if (len > 1e-6) this.segs.push({ type: 'L', x0: x, y0: y, x1: nx, y1: ny, len });
      } else {
        const [, r, sweep] = c;
        const mx = (x + nx) / 2, my = (y + ny) / 2;
        const half = Math.hypot(nx - x, ny - y) / 2;
        const h = Math.sqrt(Math.max(0, r * r - half * half));
        const ux = (ny - y) / (2 * half), uy = -(nx - x) / (2 * half);
        const side = sweep ? -1 : 1;
        const cx = mx + side * ux * h, cy = my + side * uy * h;
        const a0 = Math.atan2(y - cy, x - cx);
        let da = Math.atan2(ny - cy, nx - cx) - a0;
        if (sweep && da < 1e-9) da += TAU;
        if (!sweep && da > -1e-9) da -= TAU;
        this.segs.push({ type: 'A', cx, cy, r, a0, da, sweep, x0: x, y0: y, x1: nx, y1: ny, len: Math.abs(da) * r });
      }
      x = nx;
      y = ny;
    }
    let s = 0;
    for (const g of this.segs) {
      g.s = s;
      s += g.len;
    }
    this.length = s;
  }

  /** Point and unit tangent at distance s. */
  at(s) {
    const d = Math.min(Math.max(s, 0), this.length);
    const g = this.segs.findLast((q) => q.s <= d + 1e-9) ?? this.segs[0];
    const k = g.len ? Math.min(1, (d - g.s) / g.len) : 0;
    if (g.type === 'L') {
      return { x: g.x0 + (g.x1 - g.x0) * k, y: g.y0 + (g.y1 - g.y0) * k, tx: (g.x1 - g.x0) / g.len, ty: (g.y1 - g.y0) / g.len };
    }
    const a = g.a0 + g.da * k;
    const dir = g.da > 0 ? 1 : -1;
    return { x: g.cx + g.r * Math.cos(a), y: g.cy + g.r * Math.sin(a), tx: -Math.sin(a) * dir, ty: Math.cos(a) * dir };
  }

  /** Path commands for the piece between two distances. */
  piece(s0, s1, move = true) {
    let d = '';
    if (move) {
      const p = this.at(s0);
      d += `M${pt(p.x, p.y)}`;
    }
    for (const g of this.segs) {
      const a = Math.max(s0, g.s), b = Math.min(s1, g.s + g.len);
      if (b - a < 1e-6) continue;
      if (g.type === 'L') {
        const k = (b - g.s) / g.len;
        d += `L${pt(g.x0 + (g.x1 - g.x0) * k, g.y0 + (g.y1 - g.y0) * k)}`;
      } else {
        const e = g.a0 + (g.da * (b - g.s)) / g.len;
        const big = Math.abs((g.da * (b - a)) / g.len) > Math.PI ? 1 : 0;
        d += `A${r2(g.r)} ${r2(g.r)} 0 ${big} ${g.sweep ? 1 : 0} ${pt(g.cx + g.r * Math.cos(e), g.cy + g.r * Math.sin(e))}`;
      }
    }
    return d;
  }

  get d() {
    return this.piece(0, this.length) + (this.closed ? 'Z' : '');
  }
}

/**
 * Draw a wall along a track with real openings cut into it.
 * openings: { seg, from, to, kind: 'win' | 'door' | 'gap', hinge?: 'a' | 'b', side?: 1 | -1 }
 * Returns stroke paths for the solid wall and the opening symbols, ready to style.
 */
export function wall(track, openings = [], thick = 5) {
  const cuts = openings
    .map((o) => ({ ...o, s0: track.segs[o.seg].s + o.from, s1: track.segs[o.seg].s + o.to }))
    .sort((a, b) => a.s0 - b.s0);
  const solid = [];
  const piece = (d, s0, len) => solid.push({ d, from: s0 / track.length, share: len / track.length });
  if (!cuts.length) piece(track.d, 0, track.length);
  else if (track.closed) {
    cuts.forEach((c, i) => {
      const n = cuts[i + 1];
      if (n) piece(track.piece(c.s1, n.s0), c.s1, n.s0 - c.s1);
      else piece(track.piece(c.s1, track.length) + track.piece(0, cuts[0].s0, false), c.s1, track.length - c.s1 + cuts[0].s0);
    });
  } else {
    let s = 0;
    for (const c of cuts) {
      if (c.s0 - s > 0.01) piece(track.piece(s, c.s0), s, c.s0 - s);
      s = c.s1;
    }
    if (track.length - s > 0.01) piece(track.piece(s, track.length), s, track.length - s);
  }
  const h = thick / 2;
  const symbols = { window: '', leaf: '', swing: '' };
  for (const c of cuts) {
    const a = track.at(c.s0), b = track.at(c.s1);
    const off = (p, k) => [p.x - p.ty * k, p.y + p.tx * k];
    if (c.kind === 'win') {
      const g = track.segs[c.seg];
      for (const k of [-h, 0, h]) {
        const [x0, y0] = off(a, k), [x1, y1] = off(b, k);
        if (g.type === 'L') symbols.window += `M${pt(x0, y0)}L${pt(x1, y1)}`;
        else {
          const r = Math.hypot(x0 - g.cx, y0 - g.cy);
          symbols.window += `M${pt(x0, y0)}A${r2(r)} ${r2(r)} 0 0 ${g.sweep ? 1 : 0} ${pt(x1, y1)}`;
        }
      }
      for (const p of [a, b]) symbols.window += `M${pt(...off(p, -h))}L${pt(...off(p, h))}`;
    } else if (c.kind === 'door') {
      const hingeAtA = (c.hinge ?? 'a') === 'a';
      const [p, q] = hingeAtA ? [a, b] : [b, a];
      const side = c.side ?? 1;
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      const tip = [p.x - p.ty * len * side, p.y + p.tx * len * side];
      const sweep = (side === 1) === hingeAtA ? 0 : 1;
      symbols.leaf += `M${pt(p.x, p.y)}L${pt(...tip)}`;
      symbols.swing += `M${pt(...tip)}A${r2(len)} ${r2(len)} 0 0 ${sweep} ${pt(q.x, q.y)}`;
    }
  }
  return { solid, ...symbols };
}

/** Repeatable pseudo-random numbers, so a drawing only changes when its data does. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
