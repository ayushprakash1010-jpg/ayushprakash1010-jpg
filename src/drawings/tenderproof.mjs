// Detail: two independent readings of one sentence. If they agree the value is shown with its source;
// if they differ, only the sentence is shown.
import { Sheet } from '../lib/sheet.mjs';
import { Loop } from '../lib/loop.mjs';
import { rect } from '../lib/parts.mjs';
import { r2, pt, seeded } from '../lib/geometry.mjs';

const SCENES = [
  { from: 0.2, to: 6.9, readings: ['₹2.4 crore', '₹2.4 crore'], agree: true, label: 'Turnover needed', value: '₹2.4 crore', note: 'page 14, with the sentence' },
  { from: 7.3, to: 13.5, readings: ['5 years', '7 years'], agree: false, label: 'Experience needed', value: 'readings differ', note: 'shows the sentence only' },
];

export function tenderproof({ theme: c, narrow }) {
  const W = narrow ? 360 : 846, H = narrow ? 416 : 246;
  const s = new Sheet({
    width: W, height: H, theme: c, narrow,
    title: 'TenderProof: a value is shown only when two readings agree',
    desc: 'A sample tender page. Two separate AI readings of a marked sentence both find 2.4 crore rupees, so the value is shown with its page and sentence. For the next sentence they read 5 years and 7 years, so no value is shown, only the sentence.',
  });
  const loop = new Loop(s, 14);
  s.style('.z{stroke-dasharray:1}');
  // Seconds after a scene starts: the sentence is found, both readings arrive, they are compared, the answer lands.
  const FIND = 0.35, READ = [0.85, 1.15], COMPARE = 1.7, SEND = 1.95, ANSWER = 2.2;

  // The document: greeked lines, two of which matter.
  const page = narrow ? { x: 14, y: 8, w: 332, h: 142, gap: 14.4, n: 7, marks: [1, 4] } : { x: 20, y: 6, w: 190, h: 230, gap: 15.6, n: 12, marks: [3, 8] };
  const fold = 18, rand = seeded(7), left = page.x + 18, right = page.x + page.w - 18;
  const lineY = (i) => page.y + (narrow ? 22 : 24) + i * page.gap;
  const outline = `M${pt(page.x, page.y)}H${r2(page.x + page.w - fold)}l${fold} ${fold}V${r2(page.y + page.h)}H${r2(page.x)}Z`;
  const lines = Array.from({ length: page.n }, (_, i) => {
    const marked = page.marks.some((m) => i === m || i === m + 1);
    const start = i === 0 ? left + (right - left) * 0.2 : left;
    const end = i === 0 ? right - (right - left) * 0.2 : page.marks.includes(i) ? right : right - (right - left) * (marked ? 0.36 : rand() < 0.35 ? 0.1 + rand() * 0.45 : 0);
    return { i, marked, start, end };
  });
  const greek = (list, color, width) => s.path(list.map((l) => `M${pt(l.start, lineY(l.i))}H${r2(l.end)}`).join(''), { stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' });
  s.add(
    narrow ? '' : s.path(`M${pt(page.x + 7, page.y + page.h)}v5h${page.w}V${r2(page.y + fold + 5)}h-7`, { stroke: c.faint, 'stroke-width': 1.2 }),
    greek(lines.filter((l) => !l.marked), c.faint, 3.4),
    SCENES.map((q, k) => {
      const two = lines.filter((l) => l.i === page.marks[k] || l.i === page.marks[k] + 1);
      return two.map((l, j) => s.path(`M${pt(l.start - 3, lineY(l.i))}H${r2(l.end + 3)}`, {
        class: 'z', pathLength: 1, stroke: q.agree ? c.mark : c.red, 'stroke-opacity': q.agree ? 1 : 0.32, 'stroke-width': 13, opacity: k ? 0 : undefined,
        style: loop.draw(q.from + j * 0.2, 0.3, q.to),
      }));
    }),
    greek(lines.filter((l) => l.marked), c.furn, 3.4),
    s.path(`${outline}M${pt(page.x + page.w - fold, page.y)}v${fold}h${fold}`, { stroke: c.ink, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }),
    s.text('sample tender, page 14', { x: page.x + page.w / 2, y: page.y + page.h - 9, size: 13, anchor: 'middle', color: c.mid, weight: 1.1 }),
  );

  // The two readings.
  const box = narrow ? [{ x: 8, y: 192 }, { x: 186, y: 192 }] : [{ x: 300, y: 22 }, { x: 300, y: 152 }];
  const bw = narrow ? 166 : 188, bh = narrow ? 62 : 72;
  const node = narrow ? { x: 180, y: 278 } : { x: 394, y: 123 };
  box.forEach((b, i) => {
    s.add(s.path(rect(b.x, b.y, bw, bh), { stroke: c.ink, 'stroke-width': 1.5 }),
      s.text(i ? 'Second reading' : 'First reading', { x: b.x + 13, y: b.y + (narrow ? 20 : 24), size: 14, color: c.mid, weight: 1.15 }));
  });
  // The answer card.
  const card = narrow ? { x: 8, y: 304, w: 344, h: 104 } : { x: 572, y: 46, w: 272, h: 154 };
  const cx = card.x + (narrow ? 16 : 20), slot = rect(cx - 5, card.y + (narrow ? 37 : 53), narrow ? 158 : 172, narrow ? 31 : 37);
  const noteAt = { x: cx, y: card.y + (narrow ? 89 : 121), size: 15.5, weight: 1.3 };
  s.add(s.path(rect(card.x, card.y, card.w, card.h), { stroke: c.ink, 'stroke-width': 1.7 }));
  // The card is never blank: it names what is being looked for, and its slot stays empty until both readings are in.
  const [one, two] = SCENES;
  s.add(s.g({ opacity: 0, style: loop.frames([
    [[0, one.from + ANSWER], 'opacity:1'], [[one.from + ANSWER + 0.15, one.to + 0.15], 'opacity:0'],
    [[two.from, two.from + ANSWER], 'opacity:1'], [[two.from + ANSWER + 0.15, two.to + 0.15], 'opacity:0'], [loop.seconds, 'opacity:1']]) },
    s.path(slot, { stroke: c.furn, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }), s.text('waits for both readings', { ...noteAt, color: c.mid })),
  SCENES.map((q, k) => s.text(q.label, { x: cx, y: card.y + (narrow ? 26 : 36), size: 16, color: c.mid, weight: 1.25, opacity: k ? 0 : undefined,
    style: loop.frames(k ? [[[0, one.to + 0.2], 'opacity:0'], [[two.from, two.to], 'opacity:1'], [[two.to + 0.2, loop.seconds], 'opacity:0']]
      : [[[0, one.to], 'opacity:1'], [[one.to + 0.2, two.to + 0.2], 'opacity:0'], [loop.seconds, 'opacity:1']]) })));

  SCENES.forEach((q, k) => {
    const t = (d) => q.from + d;
    const off = k ? 0 : undefined;
    const color = q.agree ? c.ink : c.red;
    const mark = lineY(page.marks[k] + 0.5);
    const wire = (d, at, len = 0.5, col = color) => s.path(d, { class: 'z', pathLength: 1, stroke: col, 'stroke-width': 1.3, 'stroke-linejoin': 'round', opacity: off, style: loop.draw(t(at), len, q.to) });
    if (narrow) {
      // Down the margin, clear of the text, then out to both readings.
      const margin = right + 9;
      s.add([91, 269].map((x) => wire(`M${pt(right + 4, mark)}H${margin}V171H${x}V192`, FIND, 0.45)));
    } else {
      s.add(box.map((b) => wire(`M${pt(right + 4, mark)}H246L268 ${b.y + bh / 2}H${b.x}`, FIND, 0.45)));
    }
    box.forEach((b, i) => s.add(s.text(q.readings[i], { x: b.x + 13, y: b.y + (narrow ? 46 : 53), size: narrow ? 21 : 25, weight: narrow ? 1.8 : 2.1, opacity: off, style: loop.show(t(READ[i]), q.to, 0.25) })));
    // Compare: equals, or equals struck through.
    const sign = `M${pt(node.x - 7, node.y - 4)}h14M${pt(node.x - 7, node.y + 4)}h14${q.agree ? '' : `M${pt(node.x - 6, node.y + 10)}l12-20`}`;
    const joins = narrow
      ? `M91 254V${node.y}H${node.x - 17}M269 254V${node.y}H${node.x + 17}`
      : `M${node.x} ${box[0].y + bh}V${node.y - 17}M${node.x} ${box[1].y}V${node.y + 17}`;
    s.add(s.g({ opacity: off, style: loop.show(t(COMPARE), q.to, 0.25) }, s.path(joins, { stroke: color, 'stroke-width': 1.3 }),
      `<circle cx="${node.x}" cy="${node.y}" r="17" fill="${q.agree ? c.mark : 'none'}" stroke="${q.agree ? c.ink : c.red}" stroke-width="1.5"/>`,
      s.path(sign, { stroke: q.agree ? c.onMark : c.red, 'stroke-width': 2.2, 'stroke-linecap': 'round' })));
    s.add(wire(narrow ? `M${node.x} ${node.y + 17}V${card.y}` : `M${node.x + 17} ${node.y}H${card.x}`, SEND, 0.25));
    s.add(s.g({ opacity: off, style: loop.show(t(ANSWER), q.to, 0.25) },
      q.agree ? s.path(slot, { fill: c.mark }) : '',
      s.text(q.value, { x: cx, y: card.y + (narrow ? 59 : 79), size: narrow ? 25 : 29, weight: narrow ? 2.1 : 2.4, color: q.agree ? c.onMark : c.red }),
      s.text(q.note, noteAt)));
  });
  return s;
}
