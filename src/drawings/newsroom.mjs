// Detail: a sorting line for headlines. Repeats and small news drop out, and the last station is a person.
import { Sheet } from '../lib/sheet.mjs';
import { Loop } from '../lib/loop.mjs';
import { rect, circle } from '../lib/parts.mjs';
import { r2, pt } from '../lib/geometry.mjs';

const STORIES = [
  { shape: 'peak', at: 0.3, score: 9 },
  { shape: 'dot', at: 1.6, score: 4 },
  { shape: 'peak', at: 2.9, seen: true },
  { shape: 'block', at: 4.2, score: 6 },
  { shape: 'gem', at: 5.5, score: 8 },
];
const PASS = 8; // impact, out of 10
const SPEED = 92; // px per second
const SHAPES = { peak: 'M-5.5 4.5L0-5L5.5 4.5z', dot: circle(0, 0, 4.8), block: 'M-4.6-4.6h9.2v9.2h-9.2z', gem: 'M0-6L6 0L0 6L-6 0z' };

export function newsroom({ theme: c, narrow }) {
  const W = narrow ? 360 : 846, H = narrow ? 436 : 246;
  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: 'GCC Quest: headlines are sorted, scored and drafted, then a person approves',
    desc: 'Headlines ride along a belt. A headline that was seen before drops into a bin of repeats. Any story with an impact below 8 out of 10 drops out too. The rest are drafted by AI and stop at a desk. One draft is approved and lands on a calendar, the next waits for a person.',
  });
  const END = 16.2;
  const loop = new Loop(s, 17);

  // On a phone the line is cut in two and stacked, so distance along it is worked out separately.
  const at = narrow ? { gate: 84, trap: 138, score: 232, drop: 288, press: 58, desk: 176, cal: 302 } : { gate: 168, trap: 228, score: 356, drop: 416, press: 520, desk: 652, cal: 790 };
  const y1 = narrow ? 128 : 138, y2 = narrow ? 350 : 138, lap = narrow ? W + 48 : 0;
  const along = (x, second) => x + 24 + (second ? lap : 0);
  const time = (q, x, second) => q.at + along(x, second) / SPEED;
  const place = (x, y, turn = 0, size = 1) => `transform:translate(${r2(x)}px,${r2(y)}px)${turn ? ` rotate(${turn}deg)` : ''}${size === 1 ? '' : ` scale(${size})`}`;

  // Belts, rollers and the two trapdoors.
  const spans = narrow ? [[0, W, y1], [0, at.desk - 46, y2]] : [[0, at.desk - 50, y1]];
  s.style('.w{animation:roll .1739s linear infinite}@keyframes roll{to{stroke-dashoffset:-16}}');
  for (const [x0, x1, y] of spans) {
    let rollers = '';
    for (let x = x0 + 12; x <= x1 - 6; x += 24) if (y !== y1 || [at.trap, at.drop].every((d) => Math.abs(x - d) > 26)) rollers += circle(x, y + 8.5, 4);
    s.add(s.path(rollers, { stroke: c.furn, 'stroke-width': 1.1 }), s.path(`M${x0} ${y + 17}H${x1}`, { stroke: c.furn, 'stroke-width': 1.2 }),
      s.path(`M${x0} ${y + 1}H${x1}`, { class: 'w', stroke: c.ink, 'stroke-width': 2.6, 'stroke-dasharray': '13 3' }));
  }
  const drops = STORIES.map((q) => (q.seen ? time(q, at.trap) : q.score < PASS ? time(q, at.drop) : null));
  const bin = { w: 66, h: 46, y: y1 + 45 };
  for (const [x, label, hits] of [[at.trap, 'repeats', [2]], [at.drop, `below ${PASS}`, [1, 3]]]) {
    s.add(s.path(rect(x - 21, y1 - 1, 42, 20), { fill: c.paper }), s.path(`M${x - 21} ${y1}v17M${x + 21} ${y1}v17`, { stroke: c.furn, 'stroke-width': 1.2 }),
      s.path(`M${x - 21} ${y1 + 1}h41`, { stroke: c.ink, 'stroke-width': 2.6, style: `transform-origin:${x - 21}px ${y1 + 1}px;${loop.frames([
        [0, 'transform:none'], ...hits.flatMap((h) => [[drops[h] - 0.22, 'transform:none'], [[drops[h] - 0.04, drops[h] + 0.3], 'transform:rotate(78deg)'], [drops[h] + 0.55, 'transform:none']]), [loop.seconds, 'transform:none'],
      ])}` }),
      s.path(`M${x - bin.w / 2} ${bin.y}l5 ${bin.h}h${bin.w - 10}l5-${bin.h}`, { stroke: c.ink, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
      s.text(label, { x: narrow ? x - 41 : x + 43, y: bin.y + 28, size: 15, anchor: narrow ? 'end' : 'start', color: c.mid, weight: 1.2 }));
  }

  // Paper: a headline is upright, a drafted post is wide.
  const line = (x0, x1, y) => `M${x0} ${y}H${x1}`;
  const sheet = (q) => s.path('M-15-19H15V19H-15Z', { fill: c.paper, stroke: c.ink, 'stroke-width': 1.5 })
    + s.path(SHAPES[q.shape], { fill: c.furn, transform: 'translate(0 -8.5)' })
    + s.path(line(-10, 10, 3), { stroke: c.ink, 'stroke-width': 2.2 }) + s.path(line(-10, 10, 8.5) + line(-10, 4, 13), { stroke: c.furn, 'stroke-width': 1.3 });
  const card = (q, signed) => s.path('M-25-17H25V17H-25Z', { fill: c.paper, stroke: c.ink, 'stroke-width': 1.5 })
    + (signed ? s.path('M-24.2-16.2H24.2V16.2H-24.2Z', { fill: c.mark, style: loop.show(signed, END, 0.2) }) : '')
    + s.path(SHAPES[q.shape], { fill: c.furn, transform: 'translate(-14 -4)' })
    + s.path(line(-3, 19, -8), { stroke: c.furn, 'stroke-width': 2.2 }) + s.path(line(-3, 19, -1.5) + line(-3, 11, 4) + line(-19, 19, 11), { stroke: c.furn, 'stroke-width': 1.3 })
    + (signed ? s.path('M1 0L9 9L24-14', { pathLength: 1, 'stroke-dasharray': 1, stroke: c.onMark, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: loop.draw(signed, 0.3, END) }) : '');

  // Belt traffic. Each story keeps the position it ends in as its resting state.
  const rest = { 1: { x: at.drop - 11, turn: -13 }, 2: { x: at.trap, turn: 9 }, 3: { x: at.drop + 12, turn: 15 } };
  const deskY = y2 - 17;
  const lands = [];
  const desk = [];
  STORIES.forEach((q, i) => {
    const ride = [[[0, q.at], `${place(-24, y1 - 19)};opacity:1`]];
    if (drops[i]) {
      const stop = q.seen ? at.trap : at.drop, r = rest[i], y = bin.y + 21;
      s.add(s.g({ style: `${place(r.x, y, r.turn, 0.86)};${loop.frames([...ride, [drops[i], `${place(stop, y1 - 19)};animation-timing-function:ease-in`],
        [drops[i] + 0.5, place(r.x, y, r.turn, 0.86)], [END, `${place(r.x, y, r.turn, 0.86)};opacity:1`], [[END + 0.4, loop.seconds], `${place(r.x, y, r.turn, 0.86)};opacity:0`]])}` }, sheet(q)));
      return;
    }
    const inPress = time(q, at.press, true), arrive = time(q, at.desk, true);
    const turnBack = narrow ? [[time(q, W + 24), place(W + 24, y1 - 19)], [time(q, W + 24) + 0.01, place(-24, y2 - 19)]] : [];
    s.add(s.g({ opacity: 0, style: loop.frames([...ride, ...turnBack, [inPress, `${place(at.press, y2 - 19)};opacity:1`], [[inPress + 0.05, loop.seconds], `${place(at.press, y2 - 19)};opacity:0`]]) }, sheet(q)));
    if (i === 0) {
      const sign = arrive + 0.9, leave = sign + 0.75, land = leave + 0.8;
      lands.push(sign, land);
      desk.push([arrive, sign]);
      s.add(s.g({ opacity: 0, style: loop.frames([[[0, inPress], `${place(at.press, deskY)};opacity:0`], [inPress + 0.05, 'opacity:1'], [arrive, place(at.desk, deskY)], [leave, `${place(at.desk, deskY)};animation-timing-function:ease-in-out`],
        [leave + 0.4, place((at.desk + at.cal) / 2, deskY - 58, 0, 0.8)], [land, `${place(at.cal + 12, y2 - 57, 0, 0.42)};opacity:1`], [[land + 0.15, loop.seconds], `${place(at.cal + 12, y2 - 57, 0, 0.42)};opacity:0`]]) }, card(q, sign)));
    } else {
      desk.push([arrive, END]);
      s.add(s.g({ style: `${place(at.desk, deskY)};${loop.frames([[[0, inPress], `${place(at.press, deskY)};opacity:0`], [inPress + 0.05, 'opacity:1'], [arrive, place(at.desk, deskY)], [END, `${place(at.desk, deskY)};opacity:1`], [[END + 0.4, loop.seconds], `${place(at.desk, deskY)};opacity:0`]])}` }, card(q)));
    }
  });

  // Gate one reads the headline, gate two reads the score. Each shows its answer on a small display.
  const portal = (x, y) => s.path(`M${x - 25} ${y + 17}V${y - 60}H${x + 25}V${y + 17}`, { stroke: c.ink, 'stroke-width': 2, 'stroke-linejoin': 'round' })
    + s.path(rect(x - 26, y - 84, 52, 24), { fill: c.paper, stroke: c.ink, 'stroke-width': 1.6 });
  s.add(portal(at.gate, y1), portal(at.score, y1));
  const answer = (x, str, good, t, last) => s.add(s.g({ opacity: last ? undefined : 0, style: loop.show(t - 0.28, t + 0.72, 0.1) },
    good ? s.path(rect(x - 25, y1 - 83, 50, 22), { fill: c.mark }) : '',
    s.text(str, { x, y: y1 - 66.5, size: 15.5, anchor: 'middle', weight: 1.8, color: good ? c.onMark : c.red })));
  STORIES.forEach((q, i) => {
    const last = i === STORIES.length - 1;
    answer(at.gate, q.seen ? 'seen' : 'new', !q.seen, time(q, at.gate), last);
    if (!q.seen) answer(at.score, String(q.score), q.score >= PASS, time(q, at.score), last);
  });

  // The drafting machine.
  s.add(s.path(rect(at.press - 34, y2 - 74, 68, 91), { fill: c.paper, stroke: c.ink, 'stroke-width': 2 }),
    s.path(circle(at.press - 13, y2 - 51, 9) + circle(at.press + 13, y2 - 51, 9) + circle(at.press - 13, y2 - 51, 2) + circle(at.press + 13, y2 - 51, 2), { stroke: c.furn, 'stroke-width': 1.3 }),
    [0, 1, 2].map((k) => {
      const busy = STORIES.filter((q) => q.score >= PASS).map((q) => time(q, at.press, true) - 0.15);
      return s.path(line(at.press - 22, at.press + [22, 22, 6][k], y2 - 28 + k * 10), { pathLength: 1, 'stroke-dasharray': 1, stroke: c.furn, 'stroke-width': 1.6,
        style: loop.frames([[0, 'stroke-dashoffset:0'], ...busy.flatMap((t) => [[t - 0.02, 'stroke-dashoffset:0'], [t + k * 0.16, 'stroke-dashoffset:1'], [t + 0.16 + k * 0.16, 'stroke-dashoffset:0']]), [loop.seconds, 'stroke-dashoffset:0']]) });
    }));

  // The desk, and the person behind it who nods.
  const dx = at.desk;
  s.body.unshift(s.path(`M${dx - 19} ${y2}V${y2 - 34}a11 11 0 0 1 11-11h16a11 11 0 0 1 11 11V${y2}`, { stroke: c.ink, 'stroke-width': 1.7, fill: c.paper }),
    `<circle cx="${dx}" cy="${y2 - 57}" r="8.6" fill="${c.ink}" style="${loop.frames([[[0, lands[0] - 0.25], 'transform:none'], [lands[0], 'transform:translateY(4px)'], [[lands[0] + 0.3, loop.seconds], 'transform:none']], 'ease-in-out')}"/>`);
  s.add(s.path(`M${dx - 44} ${y2 + 1}h88`, { stroke: c.ink, 'stroke-width': 2.6 }), s.path(`M${dx - 36} ${y2 + 2}v28M${dx + 36} ${y2 + 2}v28`, { stroke: c.ink, 'stroke-width': 1.7 }));

  // The calendar.
  const cw = 24, ch = 21, gx = at.cal - 2 * cw, gy = y2 - 68;
  s.add(s.path(rect(gx + 2 * cw, gy, cw, ch), { fill: c.mark, style: loop.show(lands[1], END, 0.15) }),
    s.path([[0, 0], [1, 1], [3, 2]].map(([i, k]) => rect(gx + i * cw + 5, gy + k * ch + 6, cw - 10, ch - 12)).join(''), { fill: c.furn }),
    s.path([1, 2].map((k) => `M${gx} ${gy + k * ch}h${4 * cw}`).join('') + [1, 2, 3].map((k) => `M${gx + k * cw} ${gy}v${3 * ch}`).join(''), { stroke: c.furn, 'stroke-width': 1 }),
    s.path(rect(gx, gy - 14, 4 * cw, 3 * ch + 14) + `M${gx} ${gy}h${4 * cw}M${gx + 20} ${gy - 19}v9M${gx + 4 * cw - 20} ${gy - 19}v9`, { stroke: c.ink, 'stroke-width': 1.7 }));

  // Station names. The person's turns red while a draft is waiting.
  const top = narrow ? 24 : 34;
  const name = (str, x, y, more = {}) => s.add(s.text(str, { x, y, size: narrow ? 15 : 16, anchor: 'middle', weight: 1.4, ...more }));
  name('same story?', at.gate, top);
  name(`impact ${PASS} or more?`, at.score, top);
  const top2 = narrow ? y2 - 104 : top;
  name('AI drafts', at.press, top2);
  name('a person approves', at.desk, top2, { color: c.red, style: loop.frames([[0, `stroke:${c.ink}`], ...desk.flatMap(([from, to]) => [[from, `stroke:${c.ink}`], [[from + 0.2, to], `stroke:${c.red}`], [to + 0.2, `stroke:${c.ink}`]]), [loop.seconds, `stroke:${c.ink}`]]) });
  name('scheduled', at.cal, top2);
  const note = narrow ? ['Nothing is posted until someone says yes.'] : ['Nothing is posted', 'until someone says yes.'];
  s.add(note.map((v, i) => s.text(v, narrow ? { x: 6, y: 420, size: 15, color: c.mid, weight: 1.25 } : { x: 721, y: 204 + i * 21, size: 15.5, anchor: 'middle', color: c.mid, weight: 1.25 })));
  return s;
}
