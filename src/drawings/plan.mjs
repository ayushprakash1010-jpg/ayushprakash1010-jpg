// Sheet 1. The name as a building, drawn in plan: one wing for each project.
import { Sheet } from '../lib/sheet.mjs';
import { letter, measure, wrap } from '../lib/lettering.mjs';
import { r2, pt } from '../lib/geometry.mjs';
import { letters, LETTER_HEIGHT } from './letters.mjs';

const WINGS = [
  { ch: 'A', name: 'BuildMetric', does: 'measures drawings' },
  { ch: 'Y', name: 'TenderProof', does: 'checks tenders' },
  { ch: 'U', name: 'Pulse', does: 'polls the room' },
  { ch: 'S', name: 'QuestEdge', does: 'hires by referral' },
  { ch: 'H', name: 'GCC Quest', does: 'drafts the news' },
];
const TAGLINE = 'I build software that shows its work.';

// One loop: trace every wing with the crosshair, hold the finished plan, clear, start again.
const DRAFT = 1.6;
const START = 4.4, TRACE = 2.5, MOVE = 0.55, HOLD = 4.2, CLEAR = 1.1;
const LOOP = WINGS.length * (TRACE + MOVE) + HOLD + CLEAR;
const pct = (t) => (t / LOOP) * 100;

export function plan({ theme: c, narrow, data }) {
  const W = narrow ? 360 : 846;
  const k = narrow ? 0.462 : 1;
  const top = narrow ? 30 : 52;
  const gaps = narrow ? [-14, 12, 20, 27] : [-16, 12, 19, 18];
  const total = WINGS.reduce((w, q, i) => w + letters[q.ch].width + (gaps[i] ?? 0), 0);
  let x = (W / k - total) / 2;
  const placed = WINGS.map((w, i) => {
    const l = { ...w, l: letters[w.ch], x, i };
    x += l.l.width + (gaps[i] ?? 0);
    return l;
  });
  const left = placed[0].x, right = placed.at(-1).x + placed.at(-1).l.width;
  const total12 = data.contributions.total.toLocaleString('en-US');

  const H = narrow ? 424 : 470;
  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: `Ayush Prakash. ${TAGLINE}`,
    desc: `The letters A Y U S H drawn as the floor plan of one building. Each letter is a project: ${WINGS.map((w) => `${w.name} ${w.does}`).join('; ')}.`,
  });

  s.style(`.w{stroke:${c.ink};stroke-width:5;stroke-linejoin:miter}.c{stroke:${c.ink};stroke-width:4;stroke-linejoin:miter}`
    + `.p{stroke:${c.ink};stroke-width:2}.o{stroke:${c.open};stroke-width:${c.name === 'dark' ? 1 : 0.9}}.f{stroke:${c.furn};stroke-width:.9}.v{stroke:${c.faint};stroke-width:1;stroke-dasharray:14 4 2 4}`
    + `.m{stroke:${c.mark};stroke-width:42;stroke-dasharray:1;stroke-dashoffset:0}.x{stroke:${c.mid};stroke-width:.8}.d{stroke:${c.mid};stroke-width:1}`);
  s.style('@keyframes draw{from{stroke-dasharray:1;stroke-dashoffset:1}to{stroke-dasharray:1;stroke-dashoffset:0}}@keyframes in{from{opacity:0}}'
    + '.dr{animation:draw var(--n,1.4s) linear var(--d,0s) backwards}.in{animation:in .7s ease-out var(--d,0s) backwards}');

  // Grid lines and bubbles through each wing.
  if (!narrow) {
    const lines = placed.map((p, i) => {
      const gx = p.x + p.l.axis;
      return s.g({ class: 'in', style: `--d:${r2(0.08 * i)}s` },
        s.path(`M${r2(gx)} 27V${top + LETTER_HEIGHT + 18}`, { class: 'v' }),
        `<circle cx="${r2(gx)}" cy="15" r="11" stroke="${c.mid}"/>`,
        s.text(String(i + 1), { x: gx, y: 20, size: 15, anchor: 'middle', color: c.mid }));
    });
    s.add(lines);
  }

  // Highlighter, then the building over it.
  const markOpacity = 1;
  for (const p of placed) s.def(`<clipPath id="k${p.i}"><path d="${p.l.clip}" clip-rule="evenodd"/></clipPath>`);
  const tf = (p) => (k === 1 ? `translate(${r2(p.x)} ${top})` : `translate(${r2(p.x * k)} ${top}) scale(${k})`);

  const trail = [];
  const marks = placed.map((p) => {
    const t0 = p.i * (TRACE + MOVE) + MOVE;
    const len = p.l.strokes.reduce((a, q) => a + q.length, 0);
    const lift = 0.16 * (p.l.strokes.length - 1);
    let t = t0;
    const strokes = p.l.strokes.map((q, j) => {
      const dt = ((TRACE - lift) * q.length) / len;
      const name = `m${p.i}${j}`;
      s.keyframes(name, [[[0, pct(t)], 'stroke-dashoffset:1'], [[pct(t + dt), 100], 'stroke-dashoffset:0']]);
      const n = Math.max(2, Math.ceil(q.length / 16));
      for (let i = 0; i <= n; i++) {
        const at = q.at((q.length * i) / n);
        trail.push([t + (dt * i) / n, (p.x + at.x) * k, top + at.y * k]);
      }
      t += dt + 0.16;
      return s.path(q.d, { class: 'm', pathLength: 1, style: `animation:${name} ${r2(LOOP)}s linear ${START}s infinite backwards` });
    });
    return s.g({ transform: tf(p) }, s.g({ 'clip-path': `url(#k${p.i})` }, strokes));
  });
  s.keyframes('clear', [[[0, pct(LOOP - CLEAR)], `opacity:${markOpacity}`], [[pct(LOOP - 0.15), 100], 'opacity:0']]);
  s.add(s.g({ opacity: markOpacity, style: `animation:clear ${r2(LOOP)}s ease-in ${START}s infinite` }, marks));

  s.add(placed.map((p) => {
    const d = 0.35 + p.i * 0.17;
    const parts = p.l.shells.flatMap((w, j) => w.solid.map((q) => s.path(q.d, { class: `${j ? 'c' : 'w'} dr`, pathLength: 1, style: `--d:${r2(d + DRAFT * q.from)}s;--n:${r2(Math.max(0.12, DRAFT * q.share))}s` })));
    const open = p.l.shells.map((w) => w.window + w.leaf).join('') + (p.l.extraLeaf ?? '');
    const swing = p.l.shells.map((w) => w.swing).join('') + (p.l.extraSwing ?? '');
    return s.g({ transform: tf(p) },
      s.g({ class: 'in', style: `--d:${r2(d + 1.5)}s` }, s.path(p.l.furniture + p.l.plants, { class: 'f' }), s.path(p.l.partitions, { class: 'p' })),
      parts,
      s.g({ class: 'in', style: `--d:${r2(d + 1.1)}s` }, s.path(open + swing, { class: 'o' })));
  }));

  // Crosshair, following the highlighter.
  const area = narrow ? [0, 14, W, top + LETTER_HEIGHT * k + 10] : [0, 34, W, top + LETTER_HEIGHT + 12];
  const last = placed.length * (TRACE + MOVE);
  const stops = [[0, trail[0][1], trail[0][2]], ...trail, [last + 0.6, trail.at(-1)[1], trail.at(-1)[2]]];
  const ease = (axis) => stops.map((q) => [pct(q[0]), `transform:translate${axis === 1 ? 'X' : 'Y'}(${r2(q[axis])}px)`]);
  s.keyframes('cx', [...ease(1), [100, `transform:translateX(${r2(stops.at(-1)[1])}px)`]]);
  s.keyframes('cy', [...ease(2), [100, `transform:translateY(${r2(stops.at(-1)[2])}px)`]]);
  s.keyframes('co', [[0, 'opacity:0'], [[pct(0.35), pct(last)], 'opacity:1'], [[pct(last + 0.5), 100], 'opacity:0']]);
  const run = (n) => `animation:${n} ${r2(LOOP)}s linear ${START}s infinite backwards`;
  s.add(s.g({ opacity: 0, style: run('co') },
    s.g({ style: run('cx') }, s.path(`M0 ${area[1]}V${r2(area[3])}`, { class: 'x' }),
      s.g({ style: run('cy') }, s.path('M-4 -4H4V4H-4Z', { stroke: c.ink, 'stroke-width': 1.2 }))),
    s.g({ style: run('cy') }, s.path(`M0 0H${W}`, { class: 'x' }))));

  if (!narrow) wideLettering(s, { c, placed, left, right, top, total12 });
  else narrowLettering(s, { c, placed, top: top + LETTER_HEIGHT * k, total12 });
  return s;
}

/** Plot a line of text one pen stroke at a time. */
function plot(s, text, opts, start, step) {
  return letter(text, opts).glyphs.filter((g) => g.d).map((g, i) =>
    s.path(g.d, { class: 't dr', pathLength: 1, stroke: s.theme.ink, 'stroke-width': opts.weight, style: `--d:${r2(start + i * step)}s;--n:.42s` }));
}

function wideLettering(s, { c, placed, left, right, top, total12 }) {
  const y = top + LETTER_HEIGHT + 38;
  s.add(placed.map((p, i) => {
    const gx = p.x + p.l.axis;
    return s.g({ class: 'in', style: `--d:${r2(1.9 + i * 0.1)}s` },
      s.text(p.name, { x: gx, y, size: 19, anchor: 'middle', weight: 1.8 }),
      s.text(p.does, { x: gx, y: y + 19, size: 13.5, anchor: 'middle', color: c.mid, weight: 1.1 }));
  }));
  // The overall dimension carries the year.
  const dy = y + 46;
  const label = `${total12} contributions in the last 12 months`;
  const half = measure(label, 14) / 2 + 12, mid = (left + right) / 2;
  s.add(s.g({ class: 'in', style: '--d:2.4s' },
    s.path(`M${r2(left)} ${dy}H${r2(mid - half)}M${r2(mid + half)} ${dy}H${r2(right)}M${r2(left)} ${dy - 9}V${dy + 9}M${r2(right)} ${dy - 9}V${dy + 9}`, { class: 'd' }),
    s.path(`M${r2(left - 5)} ${dy + 5}L${r2(left + 5)} ${dy - 5}M${r2(right - 5)} ${dy + 5}L${r2(right + 5)} ${dy - 5}`, { stroke: c.ink, 'stroke-width': 1.8 }),
    s.text(label, { x: mid, y: dy + 4.5, size: 14, anchor: 'middle', color: c.mid, weight: 1.15 })));

  const size = 45.5;
  s.add(plot(s, TAGLINE, { x: 423, y: dy + 74, size, anchor: 'middle', weight: 3.7 }, 2.5, 0.045));

  const ty = dy + 102, th = 38;
  const cells = [['Ayush Prakash', 0], ['Full-stack developer', 1], ['New Delhi, India', 1], ['B.Tech CSE, VIT', 1]];
  const pad = 20, widths = cells.map(([t], i) => measure(t, i ? 15 : 17) + pad * 2);
  const slack = (844 - widths.reduce((a, b) => a + b, 0)) / cells.length;
  let cx = 1, rules = '';
  const text = cells.map(([t, quiet], i) => {
    const w = widths[i] + slack;
    if (i) rules += `M${r2(cx)} ${ty}v${th}`;
    const out = s.text(t, { x: cx + w / 2, y: ty + 24.5, size: quiet ? 15 : 17, anchor: 'middle', weight: quiet ? 1.2 : 1.6, color: quiet ? c.mid : c.ink });
    cx += w;
    return out;
  });
  s.add(s.g({ class: 'in', style: '--d:3.6s' }, s.path(`M1 ${ty}H845V${ty + th}H1Z`, { stroke: c.ink, 'stroke-width': 1.4 }), s.path(rules, { stroke: c.ink, 'stroke-width': 1 }), text));
}

function narrowLettering(s, { c, placed, top, total12 }) {
  let y = top + 42;
  s.add(wrap(TAGLINE, 32, 344).map((line, i) => plot(s, line, { x: 180, y: y + i * 36, size: 32, anchor: 'middle', weight: 2.7 }, 1.8 + i * 0.7, 0.045)));
  y += 72;
  s.add(placed.map((p, i) => s.g({ class: 'in', style: `--d:${r2(2.6 + i * 0.1)}s` },
    s.text(p.ch, { x: 22, y: y + i * 25, size: 17, anchor: 'middle', weight: 1.9 }),
    s.text(p.name, { x: 42, y: y + i * 25, size: 17, weight: 1.5 }),
    s.text(p.does, { x: 346, y: y + i * 25, size: 14.5, anchor: 'end', color: c.mid, weight: 1.15 }))));
  y += 5 * 25 + 2;
  s.add(s.g({ class: 'in', style: '--d:3.4s' },
    s.path(`M8 ${r2(y - 10)}H352V${r2(y + 40)}H8Z`, { stroke: c.ink, 'stroke-width': 1.3 }),
    s.text('Full-stack developer, New Delhi', { x: 180, y: y + 10, size: 15, anchor: 'middle', weight: 1.35 }),
    s.text(`${total12} contributions in 12 months`, { x: 180, y: y + 30, size: 14, anchor: 'middle', color: c.mid, weight: 1.15 })));
}
