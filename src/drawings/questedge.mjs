// Detail: a suite of rooms in a row. The first door stays shut until the candidate says yes.
import { Sheet } from '../lib/sheet.mjs';
import { Loop } from '../lib/loop.mjs';
import { rect, circle, dimension, onMark, person } from '../lib/parts.mjs';
import { r2, pt } from '../lib/geometry.mjs';

const ROOMS = ['Asked first', 'Under review', 'Shortlisted', 'Interview', 'Hired'];
const DOOR = 40;

export function questedge({ theme: c, narrow }) {
  const W = narrow ? 360 : 846, H = narrow ? 434 : 246;
  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: 'QuestEdge: nothing moves until the candidate says yes',
    desc: 'A plan of five rooms in a row: asked first, under review, shortlisted, interview, hired. The door out of the first room is shut until the candidate agrees to be referred. One candidate says yes and walks through to hired. The next says no, and the door never opens.',
  });
  const loop = new Loop(s, 16.5);
  const END = 10.4;
  const opens = 3.3, arrive = [0, 4.7, 6.0, 7.3, 8.6];

  // Rooms run left to right on a desk and top to bottom on a phone.
  const edges = narrow ? [8, 126, 190, 254, 318, 382] : [6, 206, 366, 526, 686, 840];
  const cross = narrow ? [6, 354] : [10, 194];
  const box = (i) => (narrow ? [cross[0], edges[i], cross[1] - cross[0], edges[i + 1] - edges[i]] : [edges[i], cross[0], edges[i + 1] - edges[i], cross[1] - cross[0]]);
  const lane = narrow ? 308 : 142;
  const mid = (i) => (edges[i] + edges[i + 1]) / 2;
  const on = (along) => (narrow ? { x: lane, y: along } : { x: along, y: lane });
  const wait = on(edges[1] - 30);

  // Floors light up as they are reached.
  s.add(ROOMS.map((_, i) => (i ? s.path(rect(...box(i)), { fill: c.mark, style: loop.show(arrive[i] - 0.35, END) }) : '')));

  // Furniture says what each room is for.
  const furn = { stroke: c.furn, 'stroke-width': 1.3, 'stroke-linejoin': 'round' };
  const spot = (i) => (narrow ? [212, mid(i)] : [mid(i), 84]);
  const chair = (x, y, dx, dy) => rect(x - 6, y - 6, 12, 12) + (dx ? `M${pt(x + dx * 9, y - 6)}v12` : `M${pt(x - 6, y + dy * 9)}h12`);
  const [dx1, dy1] = spot(1), [dx2, dy2] = spot(2), [dx3, dy3] = spot(3), [dx4, dy4] = spot(4);
  s.add(
    s.path(rect(dx1 - 32, dy1 - 20, 64, 22) + `M${pt(dx1 - 13, dy1 - 14)}h26M${pt(dx1 - 9, dy1 - 6)}h18` + chair(dx1, dy1 + 13, 0, 1), furn),
    s.path(rect(dx2 - 38, dy2 - 18, 76, 36) + [0, 1, 2, 3, 4].map((k) => rect(dx2 - 32.5 + k * 13.5, dy2 - 9, 10, 18)).join(''), furn),
    s.path([1, 3].map((k) => rect(dx2 - 32.5 + k * 13.5, dy2 - 9, 10, 18)).join(''), { fill: c.furn }),
    s.path(rect(dx3 - 13, dy3 - 21, 26, 42) + chair(dx3 - 26, dy3, -1, 0) + chair(dx3 + 26, dy3 - 11, 1, 0) + chair(dx3 + 26, dy3 + 11, 1, 0), furn),
    s.path(`M${pt(dx4 - 34, dy4 - 20)}h60v18h-42v22h-18z` + `M${pt(dx4 - 4, dy4 - 14)}h22` + chair(dx4 + 6, dy4 + 10, 0, 1) + circle(dx4 + 34, dy4 + 12, 7) + `M${pt(dx4 + 34, dy4 + 5)}v14m-7-7h14m-12-5l10 10m0-10l-10 10`, furn),
  );

  // Walls, with an opening on the line of travel.
  const [a, b] = [lane - DOOR / 2, lane + DOOR / 2];
  const partitions = edges.slice(1, -1).map((e) => (narrow ? `M${cross[0]} ${e}H${a}M${b} ${e}H${cross[1]}` : `M${e} ${cross[0]}V${a}M${e} ${b}V${cross[1]}`)).join('');
  const entry = narrow ? [74 - 20, 74 + 20] : [a, b];
  const shell = narrow
    ? `M${cross[1]} ${entry[0]}V${edges[0]}H${cross[0]}V${edges[5]}H${cross[1]}V${entry[1]}`
    : `M${edges[0]} ${entry[0]}V${cross[0]}H${edges[5]}V${cross[1]}H${edges[0]}V${entry[1]}`;
  s.add(s.path(partitions, { stroke: c.ink, 'stroke-width': 3 }), s.path(shell, { stroke: c.ink, 'stroke-width': 4.5 }));

  // The door that matters. It is drawn open; the animation starts with it shut.
  const hinge = narrow ? [a, edges[1]] : [edges[1], a];
  const closed = narrow ? 'rotate(-90deg)' : 'rotate(90deg)';
  const tip = narrow ? [hinge[0], hinge[1] + DOOR] : [hinge[0] + DOOR, hinge[1]];
  const jamb = narrow ? [hinge[0] + DOOR, hinge[1]] : [hinge[0], hinge[1] + DOOR];
  s.add(
    s.path(`M${pt(...tip)}A${DOOR} ${DOOR} 0 0 ${narrow ? 0 : 1} ${pt(...jamb)}`, { stroke: c.furn, 'stroke-width': 1, 'stroke-dasharray': '3 3' }),
    s.path(`M${pt(...hinge)}L${pt(...tip)}`, { stroke: c.ink, 'stroke-width': 4, style: `transform-origin:${pt(...hinge).split(' ').map((v) => `${v}px`).join(' ')};${loop.frames([
      [[0, opens], `transform:${closed};stroke:${c.red}`], [opens + 0.15, `transform:${closed};stroke:${c.ink}`],
      [[opens + 0.75, END + 0.1], `transform:none;stroke:${c.ink}`], [[END + 0.5, loop.seconds], `transform:${closed};stroke:${c.red}`],
    ], 'ease-in-out')}` }),
  );

  // Names.
  ROOMS.forEach((name, i) => {
    const o = narrow
      ? { x: 22, y: i ? mid(i) + 5.5 : edges[0] + 30, size: 17, weight: 1.6 }
      : { x: edges[i] + 15, y: cross[0] + 27, size: 17, weight: 1.6 };
    s.add(i ? onMark(s, loop, name, o, arrive[i] - 0.35, END) : s.text(name, o));
  });

  // Question and answer.
  const q = narrow ? { x: 22, y: edges[0] + 61 } : { x: edges[0] + 15, y: cross[0] + 56 };
  const ask = (from, to, last) => s.add(s.text('May we refer you?', { ...q, size: 16, color: c.mid, weight: 1.25, opacity: last ? undefined : 0, style: loop.show(from, to) }));
  ask(1.5, END, true);
  ask(12.0, 15.5, false);
  const ax = q.x, ay = q.y + 29;
  s.add(s.g({ style: loop.show(2.9, END, 0.2) }, s.path(rect(ax - 5, ay - 18, 44, 25), { fill: c.mark }), s.text('Yes', { x: ax, y: ay, size: 20, weight: 2, color: c.onMark })),
    s.text('No', { x: ax, y: ay, size: 20, weight: 2, color: c.red, opacity: 0, style: loop.show(13.5, 15.5, 0.2) }));

  // Two candidates. The first ends up hired, the second simply leaves.
  const away = narrow ? { x: W + 24, y: wait.y } : { x: -24, y: wait.y };
  const home = on(narrow ? mid(4) : mid(4) + 6);
  const to = (p, o) => `transform:translate(${r2(p.x - o.x)}px,${r2(p.y - o.y)}px)`;
  const stops = arrive.slice(1).flatMap((t, i) => {
    const p = i === 3 ? home : on(mid(i + 1));
    return [[t, to(p, home)], [t + (i === 3 ? 0 : 0.5), to(p, home)]];
  });
  s.add(s.g({ style: loop.frames([[[0, 0.4], `${to(away, home)};opacity:1`], [1.3, to(wait, home)], [opens + 0.6, to(wait, home)], ...stops, [END, `${to(home, home)};opacity:1`], [[END + 0.4, loop.seconds], `${to(home, home)};opacity:0`]], 'ease-in-out') },
    person(s, home.x, home.y, narrow ? 90 : 0)));
  s.add(s.g({ opacity: 0, style: loop.frames([[[0, 11], `${to(away, wait)};opacity:1`], [11.8, `${to(wait, wait)};opacity:1`], [14.1, to(wait, wait)], [[15.1, loop.seconds], `${to(away, wait)};opacity:1`]], 'ease-in-out') },
    person(s, wait.x, wait.y, narrow ? 90 : 0)));

  // Who decides where.
  if (narrow) s.add(['First the candidate decides,', 'then the company. AI only advises.'].map((v, i) => s.text(v, { x: 6, y: 406 + i * 20, size: 15, color: c.mid, weight: 1.25 })));
  else {
    const y = 224;
    s.add(dimension(s, { x0: edges[0], y0: y, x1: edges[1], y1: y, label: 'candidate decides', color: c.mid, size: 15 }),
      dimension(s, { x0: edges[1], y0: y, x1: edges[5], y1: y, label: 'company decides, AI only advises', color: c.mid, size: 15 }));
  }
  return s;
}
