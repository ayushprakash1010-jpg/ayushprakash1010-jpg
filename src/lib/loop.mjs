// Timing for drawings that repeat. Everything is written as seconds inside one loop and
// becomes CSS keyframes. With animation off, elements keep their finished state.
import { r2 } from './geometry.mjs';

export class Loop {
  constructor(sheet, seconds, prefix = 'k') {
    Object.assign(this, { sheet, seconds, prefix, n: 0 });
  }

  p(t) { return Math.max(0, Math.min(100, (t / this.seconds) * 100)); }

  /** Any keyframes: stops are [seconds, css]. */
  frames(stops, timing = 'linear') {
    const name = `${this.prefix}${this.n++}`;
    this.sheet.keyframes(name, stops.map(([t, css]) => [[t].flat().map((v) => this.p(v)), css]));
    return `animation:${name} ${this.seconds}s ${timing} infinite both`;
  }

  /** Visible between two times. Leave `to` out to stay until the loop clears. */
  show(from, to = this.seconds - 0.7, fade = 0.35) {
    const start = from <= 0 ? [[0, 'opacity:1']] : [[[0, from], 'opacity:0'], [from + fade, 'opacity:1']];
    return this.frames([...start, [to, 'opacity:1'], [[Math.min(this.seconds, to + fade), this.seconds], 'opacity:0']]);
  }

  /** Hidden between two times, visible otherwise. */
  hide(from, to, fade = 0.35) {
    return this.frames([[[0, from], 'opacity:1'], [[from + fade, to], 'opacity:0'], [[to + fade, this.seconds], 'opacity:1']]);
  }

  /** Stroke drawn from its start; use with pathLength="1" and stroke-dasharray 1. */
  draw(from, length, to = this.seconds - 0.7) {
    return this.frames([
      [[0, from], 'stroke-dashoffset:1;opacity:1'], [[from + length, to], 'stroke-dashoffset:0;opacity:1'],
      [[Math.min(this.seconds - 0.02, to + 0.35), this.seconds], 'stroke-dashoffset:0;opacity:0'],
    ]);
  }
}
