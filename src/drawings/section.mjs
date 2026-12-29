// Sheet 3. The stack as a building cut in half. Every lit window is one project that uses the tool.
import { Sheet } from '../lib/sheet.mjs';
import { Loop } from '../lib/loop.mjs';
import { measure } from '../lib/lettering.mjs';
import { rect, circle } from '../lib/parts.mjs';
import { r2, pt, seeded } from '../lib/geometry.mjs';

const LOOP = 18, CALL = 1.75, SLAB = 5;

export function section({ theme: c, narrow, stack }) {
  const W = narrow ? 360 : 846;
  const u = narrow
    ? { size: 15.5, pitch: 8, ww: 5.6, wh: 9.5, gap: 17, row: 39, head: 25, left: 6, shaft: 30, right: 354, roof: 62 }
    : { size: 17, pitch: 11, ww: 7.6, wh: 10.5, gap: 19, row: 58, head: 0, left: 128, shaft: 40, right: 838, roof: 68 };
  const x0 = u.left + u.shaft + (narrow ? 11 : 17), x1 = u.right - 12;

  // Lay the tools out in rooms, then let each floor take the height it needs.
  let y = u.roof;
  const floors = stack.floors.map((f) => {
    const cells = Object.entries(f.tools).map(([tool, list]) => ({ tool, n: list.length, w: Math.max(measure(tool, u.size), list.length * u.pitch + 5 + measure(String(list.length), 13)) }));
    const rows = [[]];
    let x = x0;
    for (const q of cells) {
      if (narrow && x + q.w > x1 && rows.at(-1).length) { rows.push([]); x = x0; }
      rows.at(-1).push(q);
      x += q.w + u.gap;
    }
    if (!narrow) {
      const need = rows[0].reduce((a, q) => a + q.w, 0);
      rows[0].gap = Math.min(u.gap, (x1 - x0 - need) / Math.max(1, rows[0].length - 1));
    }
    for (const [i, r] of rows.entries()) {
      let at = x0;
      for (const q of r) { Object.assign(q, { x: at, y: y + SLAB + u.head + i * u.row }); at += q.w + (r.gap ?? u.gap); }
      r.end = at;
    }
    const top = y, h = SLAB + u.head + rows.length * u.row - (narrow ? 0 : SLAB);
    y += h;
    return { name: f.name, rows, top, bottom: y, end: rows[0].end };
  });
  const base = y, ground = floors.at(-1).top, H = Math.ceil(base + (narrow ? 20 : 22));

  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: 'The full stack, cut through',
    desc: `A building in section with a floor for each part of the stack. Each lit window is one of ${stack.projects.length} projects. ${stack.floors.map((f) => `${f.name}: ${Object.entries(f.tools).map(([t, l]) => `${t} ${l.length}`).join(', ')}`).join('. ')}.`,
  });
  const loop = new Loop(s, LOOP);
  const furn = { stroke: c.furn, 'stroke-width': 1.3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const dimFill = c.name === 'dark' ? '0.16' : '0.24';
  const dimStroke = c.name === 'dark' ? '0.22' : '0.28';
  s.style(`.q{fill:${c.mark};stroke:${c.name === 'dark' ? c.mark : c.ink};stroke-width:1;animation:on ${LOOP}s linear infinite both}`);
  s.keyframes('on', [[0, `fill-opacity:${dimFill};stroke-opacity:${dimStroke}`], [[1, 87], 'fill-opacity:1;stroke-opacity:1'], [[89, 100], `fill-opacity:${dimFill};stroke-opacity:${dimStroke}`]]);

  // Ground first: the last floor is below it.
  const rand = seeded(17);
  let earth = '';
  for (let x = narrow ? 4 : 6; x < (narrow ? W : u.left - 22); x += 18) earth += `M${r2(x)} ${r2((narrow ? base + 15 : ground + 10))}l6-7m-2 7l6-7`;
  for (let x = u.left + 10; x < W - 10; x += 22) earth += narrow ? '' : `M${r2(x)} ${r2(base + 17)}l6-7m-2 7l6-7`;
  s.add(s.path(earth, { stroke: c.faint, 'stroke-width': 1 }));

  // Level lines carry the floor names outside the building.
  floors.forEach((f, i) => {
    if (narrow) s.add(s.text(f.name, { x: x0, y: f.top + SLAB + 17, size: 14, color: c.mid, weight: 1.15 }));
    else {
      const under = i === floors.length - 1;
      if (!under) s.add(s.path(`M0 ${f.bottom}H${u.left}`, { stroke: i === floors.length - 2 ? c.ink : c.faint, 'stroke-width': i === floors.length - 2 ? 2.2 : 1 }));
      s.add(s.text(f.name, { x: 2, y: f.bottom - (under ? 14 : 11), size: 17, weight: 1.5 }));
    }
  });

  // Rooms: name, windows, count.
  let dark = '';
  floors.forEach((f, i) => {
    let k = 0;
    f.rows.flat().forEach((q) => {
      s.add(s.text(q.tool, { x: q.x, y: q.y + (narrow ? 13 : 23), size: u.size, weight: 1.5 }));
      const wy = q.y + (narrow ? 20 : 32);
      for (let n = 0; n < q.n; n++, k++) {
        const wx = q.x + 0.6 + n * u.pitch;
        dark += rect(wx, wy, u.ww, u.wh);
        s.add(`<path class="q" d="${rect(wx, wy, u.ww, u.wh)}" style="animation-delay:${r2(0.55 + i * CALL + k * 0.035 - LOOP)}s"/>`);
      }
      s.add(s.text(String(q.n), { x: q.x + q.n * u.pitch + 4, y: wy + u.wh - 0.2, size: 13, color: c.mid, weight: 1.15 }));
    });
  });
  s.body.splice(s.body.findIndex((q) => q.includes('class="q"')), 0, s.path(dark, { stroke: c.furn, 'stroke-width': 1 }));

  // Cut concrete is solid.
  const t = narrow ? 4 : 6, sx = u.left + u.shaft;
  s.add(s.path(floors.map((f) => rect(sx, f.top - SLAB / 2 + 2.5, u.right - sx, SLAB)).join('') + rect(u.left, base, u.right - u.left, SLAB + 1)
    + rect(u.left - t, u.roof, t, base - u.roof + SLAB + 1) + rect(u.right, u.roof, t, base - u.roof + SLAB + 1), { fill: c.ink }),
  s.path(floors.map((f) => `M${sx} ${f.top + SLAB}V${r2(f.bottom - (narrow ? 38 : 40))}`).join(''), { stroke: c.ink, 'stroke-width': 2.4 }),
  s.path(rect(u.left - t, u.roof - 7, t + 2, 8) + rect(u.right - 2, u.roof - 7, t + 2, 8), { fill: c.ink }));

  // The lift takes a request down through every floor and brings the answer back.
  const cabH = narrow ? 31 : 34, cabW = u.shaft - 8, cx = u.left + u.shaft / 2;
  const stop = (f) => f.bottom - floors[0].bottom;
  const call = floors.map((f, i) => [[0.45 + i * CALL, i === floors.length - 1 ? 0.45 + i * CALL + 1.5 : 0.45 + i * CALL + 1.05], `transform:translateY(${r2(stop(f))}px)`]);
  s.def(`<clipPath id="s"><path d="${rect(u.left, u.roof, u.shaft, base - u.roof)}"/></clipPath>`);
  const fy = floors[0].bottom;
  s.add(s.path(`M${u.left + 4} ${u.roof}V${base}M${sx - 4} ${u.roof}V${base}`, { stroke: c.faint, 'stroke-width': 1 }),
    s.path(rect(u.left - 1, u.roof - 21, u.shaft + 2, 21), { fill: c.paper, stroke: c.ink, 'stroke-width': 1.8 }), s.path(circle(cx, u.roof - 10, 5.5) + circle(cx, u.roof - 10, 1.4), furn),
    s.g({ 'clip-path': 'url(#s)' }, s.g({ style: loop.frames([[0, 'transform:none'], ...call, [[LOOP - 4.2, LOOP], 'transform:none']], 'ease-in-out') },
      s.path(`M${r2(cx)} ${r2(fy - cabH - 700)}V${r2(fy - cabH)}`, { stroke: c.mid, 'stroke-width': 1.2 }),
      s.path(rect(cx - cabW / 2, fy - cabH, cabW, cabH - 1), { fill: c.paper, stroke: c.ink, 'stroke-width': 1.8 }),
      figure(s, cx, fy - 2, c.ink, c.ink))));

  roof(s, { c, u, W, narrow, furn, loop });
  if (!narrow) rooms(s, { c, u, floors, furn, rand });

  s.add(s.path(rect(1, 10, u.ww, u.wh), { fill: c.mark, stroke: c.ink, 'stroke-width': c.name === 'dark' ? 0 : 1 }),
    s.text(`= one of ${stack.projects.length} projects`, { x: 16, y: 20, size: 14.5, color: c.mid, weight: 1.2 }));
  return s;
}

/** Someone standing on the floor at (x, y), about 26 px tall. */
function figure(s, x, y, line, fill) {
  return s.path(`M${pt(x - 6, y)}v-10a6 6 0 0 1 12 0v10z`, { fill: fill ?? 'none', stroke: line, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }) + `<circle cx="${r2(x)}" cy="${r2(y - 21.5)}" r="4" fill="${fill ?? 'none'}" stroke="${line}" stroke-width="1.3"/>`;
}

/** Still building: a tower crane, a water tank and a dish. */
function roof(s, { c, u, narrow, furn, loop }) {
  const y = u.roof, mx = narrow ? 246 : 612, reach = narrow ? 92 : 186, back = narrow ? 34 : 52, jy = 13;
  let brace = '', web = '';
  for (let k = y - 1; k > jy + 14; k -= 10) brace += `M${mx - 4} ${k}l8-10m-8 0l8 10`;
  for (let x = mx + 6; x < mx + reach - 8; x += 12) web += `M${x} ${jy + 6}l6-6l6 6`;
  s.add(s.path(`M${mx - 4} ${y}V${jy + 6}M${mx + 4} ${y}V${jy + 6}M${mx - back} ${jy + 6}H${mx + reach}M${mx + 4} ${jy}H${mx + reach - 6}l6 6M${mx} ${jy - 10}L${mx - back + 6} ${jy + 6}M${mx} ${jy - 10}L${mx + reach * 0.6} ${jy}M${mx} ${jy - 10}V${jy + 6}`, { stroke: c.ink, 'stroke-width': 1.5 }),
    s.path(brace + web, { stroke: c.furn, 'stroke-width': 1 }), s.path(rect(mx - back, jy + 6, 15, 11), { fill: c.ink }), s.path(rect(mx + 5, jy + 7, 9, 10), { fill: c.paper, stroke: c.ink, 'stroke-width': 1.3 }));
  const hx = mx + reach - 24, travel = -(reach - 62);
  s.add(s.g({ style: loop.frames([[[0, 1], 'transform:none'], [8, `transform:translateX(${travel}px)`], [10, `transform:translateX(${travel}px)`], [[17, loop.seconds], 'transform:none']], 'ease-in-out') },
    s.path(`M${hx - 5} ${jy + 8}h10M${hx} ${jy + 8}v14l-9 6m9-6l9 6`, { stroke: c.ink, 'stroke-width': 1.3 }),
    s.path(rect(hx - 11, jy + 28, 22, 15), { fill: c.paper, stroke: c.ink, 'stroke-width': 1.5 }), s.path(rect(hx - 3.8, jy + 30.8, 7.6, 9.4), { fill: c.mark, stroke: c.ink, 'stroke-width': c.name === 'dark' ? 0 : 0.8 })));
  const tx = narrow ? 58 : 208;
  s.add(s.path(`M${tx} ${y}v-6m18 6v-6M${tx - 4} ${y - 6}h26v-15h-26zm0-15l13-6l13 6`, { ...furn, stroke: c.ink, 'stroke-width': 1.5 }));
  if (!narrow) s.add(s.path(`M284 ${y}v-13m-12-10a13 13 0 0 0 21 8zm10-1.5l8-8`, { ...furn, stroke: c.ink, 'stroke-width': 1.5 }));
}

/** What happens on each floor, in the space its tools leave over. */
function rooms(s, { c, u, floors, furn }) {
  const right = u.right - 14;
  const draw = {
    Interface(y) { // someone sketching a screen
      return s.path(`M${right - 44} ${y}l9-34h24l9 34M${right - 39} ${y - 14}h34` + rect(right - 38, y - 40, 32, 24) + `M${right - 34} ${y - 35}h10m-10 5h24m-24 5h16`, { ...furn, fill: c.paper }) + figure(s, right - 57, y, c.furn, c.furn);
    },
    Services(y) { // a counter where requests are handed over
      return figure(s, right - 40, y, c.furn, c.paper) + s.path(rect(right - 62, y - 17, 44, 17) + `M${right - 66} ${y - 17}h52` + `M${right - 31} ${y - 18}a4 4 0 0 1 8 0z` + rect(right - 56, y - 21, 11, 4), { ...furn, fill: c.paper }) + figure(s, right - 82, y, c.furn, c.furn) + figure(s, right - 101, y, c.furn, c.furn);
    },
    AI(y) { // the machine writes, a person reads over its shoulder
      return s.path(`M${right - 22} ${y}v-13h32M${right + 8} ${y}v-13M${right - 10} ${y - 13}l5-9h12l-5 9` + rect(right - 45, y - 14, 14, 14) + rect(right - 45.5, y - 27, 15, 11) + `M${right - 38} ${y - 27}v-5M${right - 42} ${y - 22}h2m4 0h2M${right - 31} ${y - 10}l9-3`, furn) + figure(s, right - 60, y, c.furn, c.furn);
    },
    Queues(y, from) { // jobs wait their turn on a belt
      const x0 = from + 14, x1 = right - 30, pitch = 36, n = Math.floor((x1 - x0) / pitch) + 1;
      s.def(`<clipPath id="b"><path d="${rect(x0, y - 44, x1 - x0, 44)}"/></clipPath>`);
      s.style(`.j{animation:job 2.4s linear infinite}@keyframes job{to{transform:translateX(${pitch}px)}}`);
      let boxes = '', wheels = '';
      for (let k = -1; k < n; k++) boxes += rect(x0 + 8 + k * pitch, y - 28, 18, 14) + `M${r2(x0 + 14 + k * pitch)} ${y - 28}v5h6v-5`;
      for (let x = x0 + 7; x < x1 - 4; x += 18) wheels += circle(x, y - 8, 3.4);
      return s.g({ 'clip-path': 'url(#b)' }, s.g({ class: 'j' }, s.path(boxes, furn))) + s.path(`M${r2(x0)} ${y - 13}H${r2(x1)}M${r2(x0)} ${y - 3}H${r2(x1)}` + wheels, furn) + figure(s, right - 12, y, c.furn, c.furn);
    },
    Data(y, from) { // shelves of records, with a ladder
      const x0 = from + 20, x1 = right, rand = seeded(5);
      let d = rect(x0, y - 46, x1 - x0, 46) + `M${r2(x0)} ${y - 23}H${r2(x1)}`, solid = '';
      for (const shelf of [y - 23, y]) {
        for (let x = x0 + 4; x < x1 - 8;) {
          const w = 3.5 + rand() * 3, h = 12 + rand() * 6;
          if (rand() < 0.86) (rand() < 0.22 ? (solid += rect(x, shelf - h, w, h)) : (d += rect(x, shelf - h, w, h)));
          x += w + 1;
        }
      }
      const lx = x0 + (x1 - x0) * 0.6;
      return s.path(solid, { fill: c.furn }) + s.path(d, { ...furn, 'stroke-width': 1 }) + s.path(`M${r2(lx)} ${y}l7-50m9 50l7-50M${r2(lx + 2)} ${y - 12}h14.500m-12.800-12h14.500m-12.800-12h14.500`, { stroke: c.ink, 'stroke-width': 1.5, 'stroke-linecap': 'round' });
    },
  };
  floors.forEach((f) => { if (draw[f.name]) s.add(draw[f.name](f.bottom, f.end)); });
}
