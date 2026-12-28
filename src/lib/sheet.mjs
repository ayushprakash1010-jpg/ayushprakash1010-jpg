// A sheet collects drawing parts and writes one self-contained SVG file.
import { letter } from './lettering.mjs';
import { r2 } from './geometry.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export class Sheet {
  constructor({ width, height, theme, title, desc, narrow = false }) {
    Object.assign(this, { width, height, theme, title, desc, narrow });
    this.css = [];
    this.defs = [];
    this.body = [];
  }

  style(css) { this.css.push(css); return this; }
  def(xml) { this.defs.push(xml); return this; }
  add(...xml) { this.body.push(...xml.flat(Infinity).filter(Boolean)); return this; }

  path(d, attrs = {}) { return `<path d="${d}"${this.attrs(attrs)}/>`; }

  attrs(o) {
    return Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false)
      .map(([k, v]) => ` ${k}="${typeof v === 'number' ? r2(v) : esc(v)}"`).join('');
  }

  g(attrs, ...kids) { return `<g${this.attrs(attrs)}>${kids.flat(Infinity).filter(Boolean).join('')}</g>`; }

  /** Pen lettering as one path. */
  text(str, { x, y, size = 14, anchor, track, weight, color, cls, ...attrs } = {}) {
    const t = letter(str, { x, y, size, anchor, track });
    return this.path(t.d, { class: ['t', cls].filter(Boolean).join(' '), 'stroke-width': weight ?? 1.2, stroke: color ?? this.theme.ink, ...attrs });
  }

  /** CSS keyframes from [percent, declarations] stops. */
  keyframes(name, stops) {
    return this.style(`@keyframes ${name}{${stops.map(([p, css]) => `${[p].flat().map((v) => `${r2(v)}%`).join(',')}{${css}}`).join('')}}`);
  }

  toString() {
    const { width, height, theme: c } = this;
    const base = '.t{fill:none;stroke-linecap:round;stroke-linejoin:round}';
    const calm = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
    // Phone art carries its own background: there GitHub's theme and the device's can disagree.
    const ground = this.narrow ? `<rect width="${width}" height="${height}" fill="${c.paper}"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-labelledby="t d">`
      + `<title id="t">${esc(this.title)}</title><desc id="d">${esc(this.desc)}</desc>`
      + `<style>${base}${this.css.join('')}${calm}</style>`
      + (this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '')
      + ground + this.body.join('') + '</svg>\n';
  }
}
