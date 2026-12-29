// Sheet 1. The name as a building, drawn in plan: one wing for each project.
import { Sheet } from '../lib/sheet.mjs';
import { measure, wrap } from '../lib/lettering.mjs';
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

// The building, the names and the tagline are there from the first frame, because many people look for only
// a few seconds. One loop: the crosshair lights all five wings, the finished plan holds, then it clears.
const TRACE = 0.95, MOVE = 0.2, LIFT = 0.06, HOLD = 10, CLEAR = 0.8;
const LOOP = WINGS.length * (TRACE + MOVE) + HOLD + CLEAR;
const pct = (t) => (t / LOOP) * 100;

export function plan({ theme: c, narrow }) {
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

  const H = narrow ? 424 : 432;
  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: `Ayush Prakash. ${TAGLINE}`,
    desc: `Ayush Prakash, full-stack developer, New Delhi, B.Tech CSE, VIT. ${TAGLINE} The letters A Y U S H drawn as the floor plan of one building. Each letter is a project: ${WINGS.map((w) => `${w.name} ${w.does}`).join('; ')}.`,
  });

  s.style(`.w{stroke:${c.ink};stroke-width:5;stroke-linejoin:miter}.c{stroke:${c.ink};stroke-width:4;stroke-linejoin:miter}`
    + `.p{stroke:${c.ink};stroke-width:2}.o{stroke:${c.open};stroke-width:${c.name === 'dark' ? 1 : 0.9}}.f{stroke:${c.furn};stroke-width:.9}.v{stroke:${c.faint};stroke-width:1;stroke-dasharray:14 4 2 4}`
    + `.m{stroke:${c.mark};stroke-width:42;stroke-dasharray:1;stroke-dashoffset:0}.x{stroke:${c.mid};stroke-width:.8}.d{stroke:${c.mid};stroke-width:1}`);

  // Grid lines and bubbles through each wing.
  if (!narrow) {
    const lines = placed.map((p, i) => {
      const gx = p.x + p.l.axis;
      return s.g({},
        s.path(`M${r2(gx)} 27V${top + LETTER_HEIGHT + 18}`, { class: 'v' }),
        `<circle cx="${r2(gx)}" cy="15" r="11" stroke="${c.mid}"/>`,
        s.text(String(i + 1), { x: gx, y: 20, size: 15, anchor: 'middle', color: c.mid }));
    });
    s.add(lines);
  }

  // Highlighter, then the building over it.
  for (const p of placed) s.def(`<clipPath id="k${p.i}"><path d="${p.l.clip}" clip-rule="evenodd"/></clipPath>`);
  const tf = (p) => (k === 1 ? `translate(${r2(p.x)} ${top})` : `translate(${r2(p.x * k)} ${top}) scale(${k})`);

  const trail = [];
  const marks = placed.map((p) => {
    const t0 = p.i * (TRACE + MOVE) + MOVE;
    const len = p.l.strokes.reduce((a, q) => a + q.length, 0);
    const lift = LIFT * (p.l.strokes.length - 1);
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
      t += dt + LIFT;
      return s.path(q.d, { class: 'm', pathLength: 1, style: `animation:${name} ${r2(LOOP)}s linear infinite` });
    });
    return s.g({ transform: tf(p) }, s.g({ 'clip-path': `url(#k${p.i})` }, strokes));
  });
  s.keyframes('clear', [[[0, pct(LOOP - CLEAR)], 'opacity:1'], [[pct(LOOP - 0.15), 100], 'opacity:0']]);
  s.add(s.g({ style: `animation:clear ${r2(LOOP)}s ease-in infinite` }, marks));

  s.add(placed.map((p) => {
    const wall = (inner) => p.l.shells.flatMap((w, j) => ((j > 0) === inner ? w.solid.map((q) => q.d) : [])).join('');
    const open = p.l.shells.map((w) => w.window + w.leaf + w.swing).join('') + (p.l.extraLeaf ?? '') + (p.l.extraSwing ?? '');
    return s.g({ transform: tf(p) },
      s.path(p.l.furniture + p.l.plants, { class: 'f' }), s.path(p.l.partitions, { class: 'p' }),
      s.path(wall(false), { class: 'w' }), wall(true) ? s.path(wall(true), { class: 'c' }) : '', s.path(open, { class: 'o' }));
  }));

  // Crosshair, following the highlighter.
  const area = narrow ? [0, 14, W, top + LETTER_HEIGHT * k + 10] : [0, 34, W, top + LETTER_HEIGHT + 12];
  const last = placed.length * (TRACE + MOVE);
  const stops = [[0, trail[0][1], trail[0][2]], ...trail, [last + 0.6, trail.at(-1)[1], trail.at(-1)[2]]];
  const ease = (axis) => stops.map((q) => [pct(q[0]), `transform:translate${axis === 1 ? 'X' : 'Y'}(${r2(q[axis])}px)`]);
  s.keyframes('cx', [...ease(1), [100, `transform:translateX(${r2(stops.at(-1)[1])}px)`]]);
  s.keyframes('cy', [...ease(2), [100, `transform:translateY(${r2(stops.at(-1)[2])}px)`]]);
  s.keyframes('co', [[0, 'opacity:0'], [[pct(0.2), pct(last)], 'opacity:1'], [[pct(last + 0.5), 100], 'opacity:0']]);
  const run = (n) => `animation:${n} ${r2(LOOP)}s linear infinite`;
  s.add(s.g({ opacity: 0, style: run('co') },
    s.g({ style: run('cx') }, s.path(`M0 ${area[1]}V${r2(area[3])}`, { class: 'x' }),
      s.g({ style: run('cy') }, s.path('M-4 -4H4V4H-4Z', { stroke: c.ink, 'stroke-width': 1.2 }))),
    s.g({ style: run('cy') }, s.path(`M0 0H${W}`, { class: 'x' }))));

  if (!narrow) wideLettering(s, { c, placed, top });
  else narrowLettering(s, { c, placed, top: top + LETTER_HEIGHT * k });
  return s;
}

function wideLettering(s, { c, placed, top }) {
  const y = top + LETTER_HEIGHT + 38;
  s.add(placed.map((p) => [
    s.text(p.name, { x: p.x + p.l.axis, y, size: 19, anchor: 'middle', weight: 1.8 }),
    s.text(p.does, { x: p.x + p.l.axis, y: y + 19, size: 13.5, anchor: 'middle', color: c.mid, weight: 1.1 })]),
  s.text(TAGLINE, { x: 423, y: y + 82, size: 45.5, anchor: 'middle', weight: 3.7 }));

  // The title block.
  const ty = y + 110, th = 38;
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
  s.add(s.path(`M1 ${ty}H845V${ty + th}H1Z`, { stroke: c.ink, 'stroke-width': 1.4 }), s.path(rules, { stroke: c.ink, 'stroke-width': 1 }), text);
}

function narrowLettering(s, { c, placed, top }) {
  let y = top + 42;
  s.add(wrap(TAGLINE, 32, 344).map((line, i) => s.text(line, { x: 180, y: y + i * 36, size: 32, anchor: 'middle', weight: 2.7 })));
  y += 72;
  s.add(placed.map((p, i) => [
    s.text(p.ch, { x: 22, y: y + i * 25, size: 17, anchor: 'middle', weight: 1.9 }),
    s.text(p.name, { x: 42, y: y + i * 25, size: 17, weight: 1.5 }),
    s.text(p.does, { x: 346, y: y + i * 25, size: 14.5, anchor: 'end', color: c.mid, weight: 1.15 })]));
  y += 5 * 25 + 2;
  s.add(s.path(`M8 ${r2(y - 10)}H352V${r2(y + 40)}H8Z`, { stroke: c.ink, 'stroke-width': 1.3 }),
    s.text('Ayush Prakash', { x: 180, y: y + 11, size: 17, anchor: 'middle', weight: 1.6 }),
    s.text('Full-stack developer, New Delhi', { x: 180, y: y + 30, size: 14, anchor: 'middle', color: c.mid, weight: 1.15 }));
}
