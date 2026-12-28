// Pen lettering. Every word is drawn as single strokes, so no SVG here depends on an installed font.
import fs from 'node:fs';
import { r2 } from './geometry.mjs';

const GLYPHS = JSON.parse(fs.readFileSync(new URL('./lettering.json', import.meta.url), 'utf8'));
const EM = 1024;
const KERN = { AY: -70, YU: -10, AV: -60, To: -50, Ta: -50, Te: -50, 'P.': -60, 'r.': -40, 'k.': -20, '1,': 20, ', ': -40, '. ': -30 };

const parsed = new Map();
function strokesOf(ch) {
  if (!parsed.has(ch)) {
    const g = GLYPHS[ch];
    if (!g) throw new Error(`No drawn glyph for "${ch}" (U+${ch.codePointAt(0).toString(16)}). Add it to src/lib/lettering.json.`);
    const cmds = [...g[1].matchAll(/([MLCZ])([^MLCZ]*)/g)].map((m) => [m[1], ...m[2].trim().split(/\s+/).filter(Boolean).map(Number)]);
    parsed.set(ch, { adv: g[0], cmds });
  }
  return parsed.get(ch);
}

const advance = (chars, i, size, track) => ((strokesOf(chars[i]).adv + (KERN[chars[i] + chars[i + 1]] ?? 0)) * size) / EM + track;

export function measure(text, size, track = 0) {
  const chars = [...text];
  return chars.reduce((w, _, i) => w + advance(chars, i, size, track), 0) - track;
}

/** Rough length of the longest single pen stroke, used to time plotting. */
function strokeLength(cmds, k) {
  let best = 0, run = 0, x = 0, y = 0;
  for (const c of cmds) {
    if (c[0] === 'M') { best = Math.max(best, run); run = 0; }
    else if (c[0] === 'L') run += Math.hypot(c[1] - x, c[2] - y);
    else if (c[0] === 'C') run += (Math.hypot(c[1] - x, c[2] - y) + Math.hypot(c[3] - c[1], c[4] - c[2]) + Math.hypot(c[5] - c[3], c[6] - c[4]) + Math.hypot(c[5] - x, c[6] - y)) / 2;
    if (c.length > 1) [x, y] = c.slice(-2);
  }
  return Math.max(best, run) * k;
}

/** Lay out text with its baseline at y. Returns one path per glyph plus the joined path. */
export function letter(text, { x = 0, y = 0, size = 14, anchor = 'start', track = 0 } = {}) {
  const chars = [...text];
  const width = measure(text, size, track);
  let cx = x - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
  const k = size / EM;
  const glyphs = chars.map((ch, i) => {
    const { cmds } = strokesOf(ch);
    let d = '', px = 0, py = 0;
    for (const c of cmds) {
      if (c[0] === 'Z') { d += 'z'; continue; }
      const abs = c.slice(1).map((v, j) => Math.round((j % 2 ? y + v * k : cx + v * k) * 100) / 100);
      if (c[0] === 'M') d += `M${r2(abs[0])} ${r2(abs[1])}`;
      else {
        const rel = abs.map((v, j) => r2(v - (j % 2 ? py : px)));
        d += c[0].toLowerCase() + rel.join(' ').replace(/ -/g, '-');
      }
      [px, py] = abs.slice(-2);
    }
    const g = { ch, x: cx, d, len: strokeLength(cmds, k) };
    cx += advance(chars, i, size, track);
    return g;
  });
  return { glyphs, width, d: glyphs.map((g) => g.d).join(''), len: Math.max(...glyphs.map((g) => g.len)) };
}

/** Break text into lines no wider than max. */
export function wrap(text, size, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, size) > max) { lines.push(line); line = word; }
    else line = next;
  }
  return line ? [...lines, line] : lines;
}
