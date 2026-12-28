// Drawing-office furniture shared by the detail sheets.
import { letter, measure } from './lettering.mjs';
import { r2, pt } from './geometry.mjs';

export const rect = (x, y, w, h) => `M${pt(x, y)}h${r2(w)}v${r2(h)}h${r2(-w)}z`;
export const circle = (x, y, r) => `M${pt(x - r, y)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`;

/** 45 degree hatching as a pattern fill, the way cut masonry is drawn. */
export function hatch(s, id, color, gap = 5, width = 0.9) {
  s.def(`<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V${gap}" stroke="${color}" stroke-width="${width}"/></pattern>`);
  return `url(#${id})`;
}

/** A dimension line with slashed ends and its figure set into the line. */
export function dimension(s, { x0, y0, x1, y1, label, color, size = 14, ext = 6 }) {
  const vertical = Math.abs(x1 - x0) < Math.abs(y1 - y0);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, gap = measure(label, size) / 2 + 6;
  const line = vertical
    ? `M${pt(x0, y0)}V${r2(my - gap)}M${pt(x0, my + gap)}V${r2(y1)}M${pt(x0 - ext, y0)}h${2 * ext}M${pt(x0 - ext, y1)}h${2 * ext}`
    : `M${pt(x0, y0)}H${r2(mx - gap)}M${pt(mx + gap, y0)}H${r2(x1)}M${pt(x0, y0 - ext)}v${2 * ext}M${pt(x1, y0 - ext)}v${2 * ext}`;
  const ticks = [[x0, y0], [x1, y1]].map(([x, y]) => `M${pt(x - 3.5, y + 3.5)}l7-7`).join('');
  const t = letter(label, { x: 0, y: size * 0.31, size, anchor: 'middle' });
  return s.path(line, { stroke: color, 'stroke-width': 0.9 }) + s.path(ticks, { stroke: s.theme.ink, 'stroke-width': 1.5 })
    + s.g({ transform: `translate(${pt(mx, my)})${vertical ? ' rotate(-90)' : ''}` }, s.path(t.d, { class: 't', stroke: s.theme.ink, 'stroke-width': 1.2 }));
}

/** Lettering that stays readable when the highlighter arrives underneath it. */
export function onMark(s, loop, str, o, from, to) {
  if (s.theme.name === 'light') return s.text(str, o);
  return s.text(str, { ...o, style: loop.hide(from, to), opacity: 0 }) + s.text(str, { ...o, color: s.theme.onMark, style: loop.show(from, to) });
}

/** A person seen from above: shoulders, then head. */
export function person(s, x, y, turn = 0) {
  const { paper, ink } = s.theme;
  return s.g({ transform: `translate(${pt(x, y)}) rotate(${turn})` },
    `<rect x="-6.5" y="-15" width="13" height="30" rx="6.5" fill="${paper}" stroke="${ink}" stroke-width="1.7"/>`, `<circle r="6.4" fill="${ink}"/>`);
}
