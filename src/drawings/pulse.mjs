// Detail: a room full of people votes in bursts, and each burst reaches the screen as one update.
import { Sheet } from '../lib/sheet.mjs';
import { Loop } from '../lib/loop.mjs';
import { rect } from '../lib/parts.mjs';
import { r2, pt, seeded } from '../lib/geometry.mjs';

const OPTIONS = ['Library', 'Canteen', 'Roof garden'];
// Running totals after each burst. Percentages are worked out from these.
const TALLY = [[5, 3, 4], [12, 5, 9], [21, 8, 13]];
const BURSTS = [0.6, 4.0, 7.4];
// Votes, bars and percentages all leave together, so the screen never shows a result without its votes.
const LEAVE = 12.8, FADE = 0.3;
const sum = (a) => a.reduce((x, y) => x + y, 0);

export function pulse({ theme: c, narrow }) {
  const W = narrow ? 360 : 846, H = narrow ? 420 : 246;
  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: 'Pulse: a burst of votes becomes one update on the big screen',
    desc: 'An audience seated in a fan. Votes leave the seats in bursts and meet at one point, which waits 250 milliseconds and then sends a single update to the screen, where three poll bars grow.',
  });
  const loop = new Loop(s, 13.5);
  const rand = seeded(21);

  // Seats on arcs that all face the same point.
  const hub = narrow ? { x: 180, y: 178 } : { x: 322, y: 123 };
  const seats = [];
  const rows = narrow ? [64, 86, 108, 130, 152] : [70, 95, 120, 145, 170, 195, 220, 245, 270, 295];
  for (const r of rows) {
    const reach = narrow ? Math.min(1.2, Math.asin(Math.min(1, 164 / r))) : Math.min(1.12, Math.asin(Math.min(1, 108 / r)));
    const n = Math.floor((2 * reach * r) / 22);
    for (let i = 0; i <= n; i++) {
      const a = (narrow ? -Math.PI / 2 : Math.PI) - reach + (2 * reach * i) / n;
      seats.push({ x: hub.x + r * Math.cos(a), y: hub.y + r * Math.sin(a) });
    }
  }
  const order = seats.map((q) => ({ q, k: rand() })).sort((a, b) => a.k - b.k).map((o) => o.q);
  const seatR = 5;
  s.add(s.path(seats.map((q) => `M${pt(q.x - seatR, q.y)}a${seatR} ${seatR} 0 1 0 ${2 * seatR} 0a${seatR} ${seatR} 0 1 0 ${-2 * seatR} 0`).join(''), { stroke: c.furn, 'stroke-width': 1.1 }));

  let used = 0;
  TALLY.forEach((tally, b) => {
    const fresh = sum(tally) - (b ? sum(TALLY[b - 1]) : 0);
    for (const q of order.slice(used, used + fresh)) {
      const t = BURSTS[b] + rand() * 0.7;
      s.add(`<circle cx="${r2(q.x)}" cy="${r2(q.y)}" r="${seatR}" fill="${c.mark}" stroke="${c.ink}" stroke-width="${c.name === 'dark' ? 0 : 1.1}" style="${loop.frames([[[0, t], 'opacity:0'], [[t + 0.15, LEAVE], 'opacity:1'], [[LEAVE + FADE, loop.seconds], 'opacity:0']])}"/>`);
      s.add(`<circle cx="${r2(q.x)}" cy="${r2(q.y)}" r="2.6" fill="${c.ink}" opacity="0" style="${loop.frames([
        [[0, t], 'opacity:0;transform:none'], [t + 0.1, 'opacity:1;transform:none'],
        [t + 0.75, `opacity:1;transform:translate(${r2(hub.x - q.x)}px,${r2(hub.y - q.y)}px)`], [[t + 0.8, loop.seconds], `opacity:0;transform:translate(${r2(hub.x - q.x)}px,${r2(hub.y - q.y)}px)`],
      ])}"/>`);
    }
    used += fresh;
  });

  // The hub waits for the burst to settle, then sends once.
  const hr = 27, screen = narrow ? { x: 8, y: 236, w: 344, h: 176 } : { x: 440, y: 8, w: 404, h: 230 };
  const wire = narrow ? { x0: hub.x, y0: hub.y + hr, x1: hub.x, y1: screen.y } : { x0: hub.x + hr, y0: hub.y, x1: screen.x, y1: hub.y };
  const sends = BURSTS.map((t) => t + 1.95);
  s.add(s.path(`M${pt(wire.x0, wire.y0)}L${pt(wire.x1, wire.y1)}`, { stroke: c.mid, 'stroke-width': 1.2 }),
    `<circle cx="${hub.x}" cy="${hub.y}" r="${hr}" fill="${c.paper}" stroke="${c.faint}" stroke-width="3"/>`,
    s.path(`M${hub.x} ${hub.y - hr}a${hr} ${hr} 0 1 1 -.01 0`, { pathLength: 1, 'stroke-dasharray': 1, stroke: c.name === 'dark' ? c.mark : c.ink, 'stroke-width': 3,
      style: loop.frames([[0, 'stroke-dashoffset:1'], ...sends.flatMap((t) => [[t - 0.55, 'stroke-dashoffset:1'], [t, 'stroke-dashoffset:0'], [t + 0.25, 'stroke-dashoffset:0'], [t + 0.26, 'stroke-dashoffset:1']]), [loop.seconds, 'stroke-dashoffset:1']]) }),
    s.text('250', { x: hub.x, y: hub.y + 3, size: 18, anchor: 'middle', weight: 1.8 }),
    s.text('ms', { x: hub.x, y: hub.y + 17, size: 13, anchor: 'middle', color: c.mid, weight: 1.15 }));
  const dx = wire.x1 - wire.x0, dy = wire.y1 - wire.y0;
  s.add(sends.map((t) => `<circle cx="${r2(wire.x0)}" cy="${r2(wire.y0)}" r="6" fill="${c.mark}" stroke="${c.ink}" stroke-width="1.2" opacity="0" style="${loop.frames([
    [[0, t], 'opacity:0;transform:none'], [t + 0.05, 'opacity:1;transform:none'], [t + 0.4, `opacity:1;transform:translate(${r2(dx)}px,${r2(dy)}px)`], [[t + 0.45, loop.seconds], `opacity:0;transform:translate(${r2(dx)}px,${r2(dy)}px)`]])}"/>`));

  // The screen.
  const pad = narrow ? 16 : 26, bx = screen.x + pad, bw = screen.w - pad * 2;
  const qy = screen.y + (narrow ? 27 : 40), rowH = narrow ? 45 : 57, first = screen.y + (narrow ? 52 : 74);
  s.add(s.path(rect(screen.x, screen.y, screen.w, screen.h), { stroke: c.ink, 'stroke-width': 2 }),
    s.text('What should the new floor be?', { x: bx, y: qy, size: narrow ? 18 : 21, weight: narrow ? 1.6 : 1.8 }));
  const lands = sends.map((t) => t + 0.42);
  OPTIONS.forEach((name, o) => {
    const y = first + o * rowH, barH = narrow ? 11 : 14, by = y + 8;
    const share = TALLY.map((q) => q[o] / sum(q));
    s.add(s.text(name, { x: bx, y, size: narrow ? 15 : 16.5, weight: 1.35 }));
    s.add(s.path(rect(bx, by, bw, barH), { fill: c.hair }));
    s.add(s.path(rect(bx, by, bw * share.at(-1), barH), { fill: c.mark, style: `transform-origin:${r2(bx)}px 0px;${loop.frames([
      [[0, lands[0]], 'opacity:1;transform:scaleX(0)'],
      ...lands.flatMap((t, i) => [[[t + 0.5, lands[i + 1] ?? LEAVE], `opacity:1;transform:scaleX(${r2(share[i] / share.at(-1))})`]]),
      [LEAVE + FADE, 'opacity:0;transform:scaleX(1)'], [[LEAVE + FADE + 0.01, loop.seconds], 'opacity:0;transform:scaleX(0)'],
    ])}` }));
    share.forEach((v, i) => {
      const last = i === share.length - 1;
      s.add(s.text(`${Math.round(v * 100)}%`, { x: bx + bw, y, size: narrow ? 15 : 16.5, anchor: 'end', weight: 1.5, opacity: last ? undefined : 0, style: last ? loop.frames([[[0, lands[i] + 0.1], 'opacity:0'], [[lands[i] + 0.22, LEAVE], 'opacity:1'], [[LEAVE + FADE, loop.seconds], 'opacity:0']]) : loop.show(lands[i] + 0.1, lands[i + 1], 0.12) }));
    });
  });
  return s;
}
