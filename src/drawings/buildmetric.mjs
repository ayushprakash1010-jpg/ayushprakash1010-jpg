// Detail: a room on a drawing becomes lines on a measurement sheet, and each line keeps its source.
import { Sheet } from '../lib/sheet.mjs';
import { Loop } from '../lib/loop.mjs';
import { rect, hatch, dimension } from '../lib/parts.mjs';
import { r2, pt } from '../lib/geometry.mjs';

// Room 3600 x 3000 with 230 mm walls. Every quantity below is the product of its own row.
const ROWS = [
  { item: 'Flooring', nos: 1, l: 3.6, b: 3.0, h: null, unit: 'm²' },
  { item: 'Brick wall', nos: 1, l: 3.0, b: 0.23, h: 3.0, unit: 'm³' },
  { item: 'Door D1', nos: 1, l: 0.9, b: null, h: 2.1, unit: 'm²' },
  { item: 'Window W1', nos: 1, l: 1.2, b: null, h: undefined, unit: 'm²' },
];
export const quantity = (r) => r.nos * r.l * (r.b ?? 1) * (r.h ?? 1);

export function buildmetric({ theme: c, narrow }) {
  const W = narrow ? 360 : 846, H = narrow ? 420 : 246;
  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: 'BuildMetric: every quantity traces back to the drawing',
    desc: 'A floor plan of one room beside a measurement sheet. The floor, a wall and a door light up in turn and each fills one row. The window has no height on the drawing, so its row asks for review instead of guessing.',
  });
  const loop = new Loop(s, 15);
  s.style('.z{stroke-dasharray:1}');
  const at = (i) => 0.7 + i * 2.7;
  const brick = hatch(s, 'h', c.mid, 5, 0.9), litBrick = hatch(s, 'hl', c.onMark, 5, 0.9);

  // Plan, at 0.05 px per mm. (ox, oy) is the inside corner of the room.
  const k = 0.05, t = 230 * k, w = 3600 * k, d = 3000 * k;
  const ox = narrow ? 104 : 74, oy = narrow ? 50 : 52;
  const door = [ox + 26, ox + 26 + 900 * k], win = [ox + 62, ox + 62 + 1200 * k];
  const bottom = oy + d;
  const wallPieces = [
    rect(ox - t, oy - t, win[0] - ox + t, t), rect(win[1], oy - t, ox + w + t - win[1], t),
    rect(ox - t, oy, t, d), rect(ox + w, oy, t, d),
    rect(ox - t, bottom, door[0] - ox + t, t), rect(door[1], bottom, ox + w + t - door[1], t),
  ].join('');
  const leaf = 900 * k;
  const wall = rect(narrow ? ox - t : ox + w, oy, t, d); // the wall whose line to the sheet is shortest

  // The floor is bright only until its row is filled. After that it stays soft, so the wall and the
  // door can be seen lighting up against it.
  const SOFT = 0.3, end = loop.seconds - 0.7;
  const floor = loop.frames([
    [[0, at(0)], 'fill-opacity:0'], [[at(0) + 0.35, at(1)], 'fill-opacity:1'],
    [[at(1) + 0.35, end], `fill-opacity:${SOFT}`], [[end + 0.35, loop.seconds], 'fill-opacity:0'],
  ]);
  const label = (str, o) => (c.name === 'light' ? s.text(str, o)
    : s.text(str, { ...o, style: loop.hide(at(0), at(1)) }) + s.text(str, { ...o, color: c.onMark, opacity: 0, style: loop.show(at(0), at(1)) }));

  s.add(
    s.path(rect(ox, oy, w, d), { fill: c.mark, 'fill-opacity': SOFT, style: floor }),
    s.path(wallPieces, { fill: brick }),
    s.g({ style: loop.show(at(1)) }, s.path(wall, { fill: c.mark }), s.path(wall, { fill: litBrick })),
    s.path(`M${pt(door[0], bottom)}V${r2(bottom - leaf)}A${leaf} ${leaf} 0 0 1 ${pt(door[1], bottom)}Z`, { fill: c.mark, stroke: c.mark, 'stroke-width': 3, style: loop.show(at(2)) }),
    s.path(rect(win[0], oy - t, win[1] - win[0], t), { fill: c.red, 'fill-opacity': 0.85, style: loop.show(at(3)) }),
    s.path(`M${pt(ox, oy)}H${r2(ox + w)}V${r2(bottom)}H${r2(door[1])}v${t}H${r2(ox + w + t)}V${r2(oy - t)}H${r2(win[1])}v${t}M${pt(win[0], oy)}v${-t}H${r2(ox - t)}V${r2(bottom + t)}H${r2(door[0])}v${-t}H${r2(ox)}V${r2(oy)}`, { stroke: c.ink, 'stroke-width': 1.8, 'stroke-linejoin': 'miter' }),
    s.path([0, t / 2, t].map((v) => `M${pt(win[0], oy - v)}H${r2(win[1])}`).join(''), { stroke: c.ink, 'stroke-width': 1 }),
    s.path(`M${pt(door[0], bottom)}V${r2(bottom - leaf)}`, { stroke: c.ink, 'stroke-width': 2 }),
    s.path(`M${pt(door[0], bottom - leaf)}A${leaf} ${leaf} 0 0 1 ${pt(door[1], bottom)}`, { stroke: c.name === 'dark' ? c.furn : c.mid, 'stroke-width': 1 }),
    dimension(s, { x0: ox, y0: oy - t - 20, x1: ox + w, y1: oy - t - 20, label: '3600', color: c.mid, size: 15 }),
    dimension(s, { x0: ox - t - 24, y0: oy, x1: ox - t - 24, y1: bottom, label: '3000', color: c.mid, size: 15 }),
  );
  s.add(
    label('Room 1', { x: ox + w * 0.63, y: oy + d * 0.44, size: 19, anchor: 'middle', weight: 1.7 }),
    label('W1', { x: (win[0] + win[1]) / 2, y: oy + 17, size: 13.5, anchor: 'middle', weight: 1.4 }),
    label('D1', { x: door[1] + 10, y: bottom - 8, size: 13.5, weight: 1.4 }),
  );

  // The sheet.
  const tx = narrow ? 6 : 346, ty = narrow ? 238 : 8, tw = W - tx - (narrow ? 6 : 2), rh = narrow ? 34 : 45;
  const col = narrow
    ? { item: tx + 6, nos: tx + 120, l: tx + 164, b: tx + 208, h: tx + 252, q: tx + tw - 6 }
    : { item: tx + 14, nos: tx + 172, l: tx + 232, b: tx + 294, h: tx + 356, q: tx + tw - 14 };
  const size = narrow ? 14.5 : 17, head = narrow ? 13 : 14.5;
  const y = (i) => ty + rh * (i + 1);
  const mid = (i) => y(i) + rh / 2 + size * 0.31;
  const anchors = [
    narrow ? [ox + w - 14, oy + d * 0.7] : [ox + w - 14, y(0) + rh / 2],
    narrow ? [ox - t / 2, oy + d * 0.62] : [ox + w + t / 2, y(1) + rh / 2],
    [door[0] + 15, bottom - 14], [win[1] - 8, oy - t / 2],
  ];
  ROWS.forEach((r, i) => {
    const review = r.h === undefined;
    s.add(s.path(rect(tx, y(i), tw, rh), review
      ? { fill: c.red, 'fill-opacity': 0.13, style: loop.show(at(i) + 0.45) }
      : { fill: c.mark, 'fill-opacity': c.name === 'dark' ? 0.16 : 0.5, style: loop.show(at(i) + 0.45) }));
    s.add(s.text(r.item, { x: col.item, y: mid(i), size, weight: 1.45 }));
    const f = (v, n = 2) => (v === null ? '–' : v.toFixed(n));
    const cells = [[r.nos.toFixed(0), col.nos], [f(r.l), col.l], [f(r.b), col.b], [review ? '?' : f(r.h), col.h]];
    s.add(s.g({ style: loop.show(at(i) + 0.55) },
      cells.map(([v, x], j) => s.text(v, { x, y: mid(i), size, anchor: 'end', color: review && j === 3 ? c.red : c.mid, weight: review && j === 3 ? 2 : 1.25 })),
      s.text(review ? 'needs review' : `${quantity(r).toFixed(2)} ${r.unit}`, { x: col.q, y: mid(i), size: review && narrow ? 13.5 : size, anchor: 'end', color: review ? c.red : c.ink, weight: 1.75 })));
  });
  s.add([['Item', col.item, 'start'], ['Nos', col.nos, 'end'], ['L', col.l, 'end'], ['B', col.b, 'end'], ['H', col.h, 'end'], ['Quantity', col.q, 'end']]
    .map(([v, x, anchor]) => s.text(v, { x, y: ty + rh / 2 + 5, size: head, anchor, color: c.mid, weight: 1.15 })));
  const rules = [1, 2, 3, 4].map((i) => `M${tx} ${ty + rh * i}h${tw}`).join('');
  s.add(s.path(rules, { stroke: c.faint, 'stroke-width': 1 }), s.path(rect(tx, ty, tw, rh * 5), { stroke: c.ink, 'stroke-width': 1.6 }));

  // Trace lines from the drawing to the row it fills.
  ROWS.forEach((r, i) => {
    const [ax, ay] = anchors[i], color = r.h === undefined ? c.red : c.ink;
    const end = [tx, y(i) + rh / 2];
    // On a phone the window's line goes round the outside, so it never crosses the room's name.
    const round = i === 3 ? `V${r2(oy - t - 8)}H${r2(ox + w + t + 10)}V228` : `L${pt(ax - 8, 228)}`;
    // The door's line leaves through the doorway, so it never crosses the door's own tag.
    const out = i === 2 ? `V${r2(bottom + t + 11)}H${tx - 12}V${r2(end[1])}` : `L${pt(tx - 26, ay)}L${pt(tx - 12, end[1])}`;
    const bend = narrow ? `${round}H2.5V${r2(end[1])}H${tx}` : `${out}L${pt(...end)}`;
    s.add(s.path(`M${pt(ax, ay)}${bend}`, { class: 'z', pathLength: 1, stroke: color, 'stroke-width': 1.3, 'stroke-linejoin': 'round', opacity: 0, style: loop.draw(at(i) + 0.1, 0.55, at(i) + 2.3) }),
      `<circle cx="${r2(ax)}" cy="${r2(ay)}" r="3.4" fill="${color}" opacity="0" style="${loop.show(at(i), at(i) + 2.3, 0.2)}"/>`);
  });
  return s;
}
