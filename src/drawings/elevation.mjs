// Sheet 2. The year as a street elevation: a building for each week, a lit window for each few contributions.
import { Sheet } from '../lib/sheet.mjs';
import { measure } from '../lib/lettering.mjs';
import { r2, seeded } from '../lib/geometry.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function weeksOf(days) {
  const weeks = [];
  for (const [date, n] of days) {
    if (!weeks.length || new Date(`${date}T00:00Z`).getUTCDay() === 0) weeks.push({ start: date, n: 0, month: null });
    const w = weeks.at(-1);
    w.n += n;
    if (date.endsWith('-01')) w.month = MONTHS[Number(date.slice(5, 7)) - 1];
  }
  return weeks;
}

export function elevation({ theme: c, narrow, data }) {
  const all = weeksOf(data.contributions.days);
  const weeks = narrow ? all.slice(-26) : all;
  const W = narrow ? 360 : 846, H = narrow ? 292 : 268;
  const ground = H - 44, tall = narrow ? 172 : 168;
  const x0 = narrow ? 8 : 10, x1 = narrow ? 322 : 800;
  const pitch = (x1 - x0) / weeks.length, wide = pitch - (narrow ? 2 : 2.2);
  const peak = Math.max(...weeks.map((w) => w.n), 40);
  const unit = [10, 20, 40, 50, 100, 200].find((u) => peak / u <= 30) ?? 400; // contributions per storey
  const px = tall / peak, storey = unit * px;
  const total = data.contributions.total.toLocaleString('en-US');

  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: 'The last 12 months, drawn as a street',
    desc: `One building for each week, taller for busier weeks. Each lit window is ${unit / 2} contributions. ${total} contributions in all; the busiest week had ${peak}.`,
  });
  const dark = c.name === 'dark';
  const LOOP = 18, sweep = 5.5;
  s.style(`.b{fill:${dark ? '#1a222c' : c.ink};stroke:${dark ? '#5b6672' : c.ink};stroke-width:1}.q{fill:${c.mark}}.r{stroke:${dark ? '#5b6672' : c.ink};stroke-width:1.1}.g{stroke:${c.faint};stroke-width:1;stroke-dasharray:2 5}`
    + `.on{animation:on ${LOOP}s linear infinite both}`);
  s.keyframes('on', [[0, 'opacity:0'], [[1.6, 92], 'opacity:1'], [[95, 100], 'opacity:0']]);

  // Height lines first, so the street stands in front of them.
  const step = [25, 50, 100, 200, 400, 500].find((v) => peak / v <= 3.2) ?? 1000;
  for (let v = step; v <= peak * 0.98; v += step) {
    const y = ground - v * px;
    s.add(s.path(`M${x0} ${r2(y)}H${x1 + 4}`, { class: 'g' }), s.text(String(v), { x: W - 4, y: y + 4.5, size: 13, anchor: 'end', color: c.mid, weight: 1.1 }));
  }

  const rand = seeded(1010);
  const roofs = [], trees = [], towers = [];
  weeks.forEach((w, i) => {
    const x = x0 + i * pitch + (pitch - wide) / 2;
    const a = rand(), b = rand();
    if (!w.n) {
      if (a < 0.42) {
        const t = 9 + b * 8, r = 3.4 + b * 2.4;
        trees.push(`M${r2(x + wide / 2)} ${ground}v${r2(-t)}m${r2(-r)} ${r2(-r)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`);
      }
      return;
    }
    const h = w.n * px, y = ground - h;
    let windows = '';
    const cols = 2, ww = wide * 0.27, wh = Math.min(3.4, storey * 0.52);
    const lit = Math.max(1, Math.round(w.n / (unit / cols)));
    for (let k = 0; k < lit; k++) {
      const floor = Math.floor(k / cols);
      const wy = ground - floor * storey - storey * 0.5 - wh / 2;
      if (wy < y + 0.4) break;
      windows += `M${r2(x + wide * (k % cols ? 0.6 : 0.13))} ${r2(wy)}h${r2(ww)}v${r2(wh)}h${r2(-ww)}z`;
    }
    if (h < storey) windows = `M${r2(x + wide * 0.36)} ${r2(ground - h * 0.72)}h${r2(ww)}v${r2(h * 0.5)}h${r2(-ww)}z`;
    if (h > 24) {
      const left = b < 0.5, rx = left ? x + 1.4 : x + wide - 6.2;
      if (a < 0.5) roofs.push(`M${r2(rx + 0.8)} ${r2(y)}v-2.4M${r2(rx + 4)} ${r2(y)}v-2.4M${r2(rx)} ${r2(y - 2.4)}h4.8v-4h-4.8z`); // water tank
      else if (a < 0.72) roofs.push(`M${r2(rx)} ${r2(y)}v-5h4.8v5`); // stair head
      else if (h > 60) roofs.push(`M${r2(x + wide / 2)} ${r2(y)}v-4.6m-4.2-3.4a4.6 4.6 0 0 0 7.4 2.6zm3.8-.6l2.8-3`); // satellite dish
    }
    towers.push(`<rect class="b" x="${r2(x)}" y="${r2(y)}" width="${r2(wide)}" height="${r2(h)}"/>`
      + `<path class="q on" d="${windows}" style="animation-delay:${r2((i / weeks.length) * sweep - LOOP)}s"/>`);
  });
  s.add(s.path(trees.join(''), { stroke: c.mid, 'stroke-width': 1 }), s.path(roofs.join(''), { class: 'r' }), towers);

  // Ground, with the earth hatched below it.
  let earth = '';
  for (let x = 4; x < W - 40; x += 17) earth += `M${r2(x)} ${ground + 7}l5-6M${r2(x + 4)} ${ground + 7}l5-6`;
  s.add(s.path(`M0 ${ground}H${W}`, { stroke: c.ink, 'stroke-width': 2 }), s.path(earth, { stroke: c.faint, 'stroke-width': 1 }));
  let lastLabel = -99;
  weeks.forEach((w, i) => {
    const x = x0 + (i + 0.5) * pitch;
    if (!w.month || x - lastLabel < 34 || x > W - 14) return;
    lastLabel = x;
    s.add(s.path(`M${r2(x)} ${ground + 9}v5`, { stroke: c.mid, 'stroke-width': 1 }), s.text(w.month, { x, y: ground + 30, size: 14, anchor: 'middle', color: c.mid, weight: 1.15 }));
  });

  kite(s, { c, weeks, px, ground, pitch, x0, narrow });
  notes(s, { c, weeks, px, ground, pitch, x0, wide, unit, peak, narrow, W });
  return s;
}

/** Delhi rooftops fly kites. This one takes the emptiest stretch of sky beside a tall building. */
function kite(s, { c, weeks, px, ground, pitch, x0, narrow }) {
  const reach = narrow ? 4 : 5;
  let best = null;
  weeks.forEach((w, i) => {
    if (w.n * px < 40) return;
    for (const dir of [1, -1]) {
      const next = Array.from({ length: reach }, (_, k) => weeks[i + dir * (k + 1)]);
      if (next.some((q) => !q)) continue;
      const clear = Math.max(...next.map((q) => q.n));
      if (!best || clear < best.clear) best = { i, dir, clear, n: w.n };
    }
  });
  if (!best) return;
  const ax = x0 + (best.i + 0.5) * pitch, ay = ground - best.n * px;
  const kx = ax + best.dir * pitch * (reach - 0.4), ky = Math.max(58, ay - 26);
  s.style('.k{animation:sway 7s ease-in-out infinite alternate}').keyframes('sway', [[0, 'transform:rotate(-3deg)'], [100, 'transform:rotate(3.5deg)']]);
  s.add(s.g({ class: 'k', style: `transform-origin:${r2(ax)}px ${r2(ay)}px` },
    s.path(`M${r2(ax)} ${r2(ay)}Q${r2((ax + kx) / 2)} ${r2(Math.max(ay, ky) + 9)} ${r2(kx)} ${r2(ky)}`, { stroke: c.mid, 'stroke-width': 0.8 }),
    s.g({ transform: `translate(${r2(kx)} ${r2(ky)}) rotate(${best.dir * 24})` },
      s.path('M0 -13L10.5 -1L0 11L-10.5 -1Z', { fill: c.red }),
      s.path('M0 11L4 17H-4Z', { fill: c.red }),
      s.path('M0 -13V11M-10.5 -1Q0 -11 10.5 -1', { stroke: c.paper, 'stroke-width': 1 }))));
}

function notes(s, { c, weeks, px, ground, pitch, x0, wide, unit, peak, narrow, W }) {
  const i = weeks.findIndex((w) => w.n === peak);
  const x = x0 + (i + 0.5) * pitch, y = ground - peak * px;
  const label = `${peak} in one week`;
  const onLeft = x > W / 2;
  const tx = x + (onLeft ? -1 : 1) * (wide / 2 + 16);
  s.add(s.path(`M${r2(x + (onLeft ? -1 : 1) * (wide / 2 + 2))} ${r2(y + 1)}H${r2(tx)}`, { stroke: c.ink, 'stroke-width': 1 }),
    s.text(label, { x: tx + (onLeft ? -5 : 5), y: y + 5.5, size: 15, anchor: onLeft ? 'end' : 'start', weight: 1.4 }));
  const key = `= ${unit / 2} contributions`;
  const top = 18;
  s.add(s.path(`M1 ${top - 9}h9v9h-9z`, { fill: c.mark, stroke: c.ink, 'stroke-width': c.name === 'dark' ? 0 : 1 }),
    s.text(key, { x: 17, y: top - 0.5, size: 14, color: c.mid, weight: 1.15 }),
    s.text(narrow ? 'last 26 weeks' : 'one building per week, last 12 months', { x: narrow ? W - 4 : 17 + measure(key, 14) + 22, y: top - 0.5, size: 14, anchor: narrow ? 'end' : 'start', color: c.mid, weight: 1.15 }));
}
