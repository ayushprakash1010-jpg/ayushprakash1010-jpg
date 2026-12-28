// The five wings of the building. Each letter is a floor plan 190 units tall,
// furnished for the project it stands for.
import { Track, wall, pt, r2 } from '../lib/geometry.mjs';

export const LETTER_HEIGHT = 190;

/** Local frame along a line: (s, u) = distance along it, offset across it. */
const frame = ([x0, y0], [x1, y1]) => {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const tx = (x1 - x0) / len, ty = (y1 - y0) / len;
  return (s, u) => [x0 + tx * s - ty * u, y0 + ty * s + tx * u];
};
const poly = (pts, close = true) => `M${pts.map((p) => pt(...p)).join('L')}${close ? 'Z' : ''}`;
const box = (f, s0, u0, s1, u1) => poly([f(s0, u0), f(s1, u0), f(s1, u1), f(s0, u1)]);
const bar = (f, s0, u0, s1, u1) => poly([f(s0, u0), f(s1, u1)], false);
const dot = ([x, y], r) => `M${pt(x - r, y)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`;
const flat = frame([0, 0], [1, 0]);

const win = (seg, from, to) => ({ seg, from, to, kind: 'win' });
const door = (seg, from, to, hinge = 'a', side = 1) => ({ seg, from, to, kind: 'door', hinge, side });

/** A drawing-office desk: board, parallel rule and stool. */
const draftingDesk = (f, s, u, dir = 1) =>
  box(f, s - 5, u - 7, s + 5, u + 7) + bar(f, s - 1.5, u - 7, s - 1.5, u + 7) + dot(f(s + 9 * dir, u), 2.2);

function A() {
  const shell = new Track([54, 0], [['L', 96, 0], ['L', 150, 190], ['L', 112.5, 190], ['L', 100, 146], ['L', 50, 146], ['L', 37.5, 190], ['L', 0, 190]], true);
  const court = new Track([75, 58], [['L', 90.3, 112], ['L', 59.7, 112]], true);
  const left = frame([72.75, 0], [18.75, 190]), right = frame([77.25, 0], [131.25, 190]);
  let furn = '';
  for (const s of [66, 88]) furn += draftingDesk(left, s, 2) + draftingDesk(right, s, -2);
  furn += box(left, 162, -9, 184, 3) + box(left, 165, -6, 181, 0);
  for (let i = 0; i < 8; i++) furn += bar(right, 156 + i * 5, -14, 156 + i * 5, 14);
  furn += bar(right, 156, 0, 193, 0) + poly([right(188, -3), right(193, 0), right(188, 3)], false);
  furn += box(flat, 60, 122, 90, 136) + box(flat, 64, 125, 80, 133);
  for (const x of [66, 75, 84]) furn += dot([x, 118.6], 1.8) + dot([x, 139.6], 1.8);
  furn += box(flat, 62, 15, 88, 25) + box(flat, 65, 18, 85, 22) + dot([75, 31], 2.2);
  const tree = dot([75, 97], 7.5) + [0, 60, 120, 180, 240, 300].map((a) => {
    const t = (a * Math.PI) / 180;
    return `M${pt(75 + 2 * Math.cos(t), 97 + 2 * Math.sin(t))}L${pt(75 + 6 * Math.cos(t), 97 + 6 * Math.sin(t))}`;
  }).join('');
  return {
    width: 150,
    shells: [
      wall(shell, [win(0, 9, 33), win(1, 26, 50), win(1, 74, 98), win(1, 124, 148), win(7, 48, 72), win(7, 98, 122), win(7, 146, 170), door(6, 9, 28, 'a', 1), win(3, 12, 32), win(5, 14, 34)]),
      wall(court, [door(1, 7, 23, 'b', -1)], 4),
    ],
    partitions: 'M22.5 112H33M47 112H59.7M90.3 112H103M117 112H127.5M12.8 146H22M36 146H50M100 146H137.2',
    furniture: furn, plants: tree,
    clip: `${shell.d}${court.d}`,
    strokes: [new Track([76, -12], [['L', 16, 199]]), new Track([74, -12], [['L', 134, 199]]), new Track([44, 129], [['L', 106, 129]])],
    axis: 75,
  };
}

function Y() {
  const shell = new Track([0, 0], [['L', 40, 0], ['L', 72, 60], ['L', 104, 0], ['L', 144, 0], ['L', 90, 104], ['L', 90, 190], ['L', 54, 190], ['L', 54, 104]], true);
  const left = frame([20, 0], [72, 99]), right = frame([124, 0], [72, 99]), stem = frame([72, 104], [72, 190]);
  let furn = '';
  for (let s = 13; s <= 73; s += 10) {
    furn += box(left, s, -13, s + 3.6, 5) + box(right, s, -5, s + 3.6, 13);
  }
  furn += box(stem, 14, -7, 42, 7);
  for (const s of [20, 28, 36]) furn += dot(stem(s, 10.6), 1.9) + dot(stem(s, -10.6), 1.9);
  furn += bar(stem, 28, -7, 28, 7) + box(stem, 54, -13.5, 62, -4) + dot(stem(58, 1), 2);
  return {
    width: 144,
    shells: [wall(shell, [win(0, 9, 31), win(3, 9, 31), win(4, 18, 42), win(4, 66, 90), win(8, 27, 51), win(8, 75, 99), win(5, 22, 46), win(7, 40, 64), door(6, 8, 28, 'b', 1), win(1, 16, 40), win(2, 28, 52)])],
    partitions: 'M54 104H63M80 104H90M54 154H60M75 154H90',
    furniture: furn, plants: '',
    clip: shell.d,
    strokes: [new Track([13, -14], [['L', 72, 98], ['L', 72, 200]]), new Track([131, -14], [['L', 72, 98]])],
    axis: 72,
  };
}

function U() {
  const shell = new Track([0, 0], [['L', 36, 0], ['L', 36, 118], ['A', 34, 0, 104, 118], ['L', 104, 0], ['L', 140, 0], ['L', 140, 120], ['A', 70, 1, 0, 120]], true);
  let furn = '';
  for (const r of [43, 51, 59]) {
    const step = 6.6 / r;
    const n = Math.floor((Math.PI * 0.86) / step / 2);
    for (let i = 0; i < n; i++) {
      for (const dir of [-1, 1]) {
        const a = Math.PI / 2 + dir * (0.085 + step * (i + 0.5));
        furn += dot([70 + r * Math.cos(a), 119 + r * Math.sin(a)], 1.75);
      }
    }
  }
  for (const [x, ys] of [[18, [30, 58, 86]], [122, [30, 58, 86]]]) {
    for (const y of ys) furn += dot([x, y], 4.2) + [[-7.4, 0], [7.4, 0], [0, -7.4], [0, 7.4]].map(([a, b]) => dot([x + a, y + b], 1.4)).join('');
  }
  furn += 'M54 112A16 16 0 0 0 86 112ZM60 104H80M60 101H80' + dot([70, 118], 2.4);
  return {
    width: 140,
    shells: [wall(shell, [door(0, 8, 28, 'a', 1), door(4, 8, 28, 'b', 1), win(2, 18, 88.8), win(5, 18, 42), win(5, 62, 86), win(7, 34, 58), win(7, 78, 102), win(1, 24, 48), win(1, 64, 88), win(3, 30, 54), win(3, 70, 94)])],
    partitions: 'M0 106H10M25 106H36M104 106H115M130 106H140',
    furniture: furn, plants: '',
    clip: shell.d,
    strokes: [new Track([18, -8], [['L', 18, 120], ['A', 52, 0, 122, 120], ['L', 122, -8]])],
    axis: 70,
  };
}

function S() {
  const shell = new Track([126, 0], [['L', 56.5, 0], ['A', 56.5, 0, 56.5, 113], ['L', 75.5, 113], ['A', 20.5, 1, 75.5, 154], ['L', 6, 154], ['L', 6, 190], ['L', 75.5, 190], ['A', 56.5, 0, 75.5, 77], ['L', 56.5, 77], ['A', 20.5, 1, 56.5, 36], ['L', 126, 36]], true);
  const route = new Track([126, 18], [['L', 56.5, 18], ['A', 38.5, 0, 56.5, 95], ['L', 75.5, 95], ['A', 38.5, 1, 75.5, 172], ['L', 6, 172]]);
  const L = route.length;
  let partitions = '', leaf = '', swing = '', furn = '';
  const at = (s, u) => { const p = route.at(s); return [p.x - p.ty * u, p.y + p.tx * u]; };
  // Seven rooms, one after another: a referral moves through them in order.
  for (let i = 1; i < 7; i++) {
    const s = (L / 7) * i, k = i % 2 ? 1 : -1, a = 1.5 * k, b = 12.5 * k;
    partitions += `M${pt(...at(s, -15.5 * k))}L${pt(...at(s, a))}M${pt(...at(s, b))}L${pt(...at(s, 15.5 * k))}`;
    const hinge = at(s, b), tip = at(s + 11, b), free = at(s, a);
    leaf += `M${pt(...hinge)}L${pt(...tip)}`;
    swing += `M${pt(...tip)}Q${pt(...at(s + 10, a + 2.5 * k))} ${pt(...free)}`;
  }
  for (let i = 0; i < 7; i++) {
    const s = (L / 7) * (i + 0.5) + 3, k = i % 2 ? 1 : -1;
    furn += poly([at(s - 9, -11 * k), at(s + 6, -11 * k), at(s + 6, -4.5 * k), at(s - 9, -4.5 * k)]);
    furn += dot(at(s - 5, 0), 1.9) + dot(at(s + 2, 0), 1.9);
    if (i === 6) furn += dot(at(s + 14, 5), 3);
  }
  return {
    width: 132,
    shells: [wall(shell, [win(0, 12, 36), win(1, 42, 66), win(1, 104, 128), win(7, 48, 72), win(7, 112, 136), win(6, 26, 50), win(10, 32, 56), win(4, 18, 42), door(5, 9, 27, 'a', 1), door(11, 9, 27, 'a', 1)])],
    partitions, extraLeaf: leaf, extraSwing: swing,
    furniture: furn, plants: '',
    clip: shell.d,
    strokes: [new Track([134, 18], [['L', 56.5, 18], ['A', 38.5, 0, 56.5, 95], ['L', 75.5, 95], ['A', 38.5, 1, 75.5, 172], ['L', -2, 172]])],
    axis: 66,
  };
}

function H() {
  const shell = new Track([0, 0], [['L', 36, 0], ['L', 36, 77], ['L', 100, 77], ['L', 100, 0], ['L', 136, 0], ['L', 136, 190], ['L', 100, 190], ['L', 100, 113], ['L', 36, 113], ['L', 36, 190], ['L', 0, 190]], true);
  let furn = '';
  for (const y of [14, 30, 46, 62, 122, 138, 154]) {
    furn += box(flat, 6, y, 15, y + 6) + box(flat, 21, y, 30, y + 6) + dot([10.5, y + 9.4], 1.7) + dot([25.5, y + 9.4], 1.7);
  }
  // The press: everything passes along one belt before it can leave the building.
  furn += 'M30 89H106M30 101H106';
  for (let x = 34; x <= 104; x += 5) furn += `M${x} 89V101`;
  furn += box(flat, 58, 84.5, 78, 105.5);
  for (const y of [12, 44, 122]) {
    furn += box(flat, 109, y, 127, y + 18) + box(flat, 112, y + 3, 119, y + 15);
    furn += dot([105.4, y + 9], 1.8) + dot([130.6, y + 9], 1.8);
  }
  furn += box(flat, 105, 152, 131, 158);
  return {
    width: 136,
    shells: [wall(shell, [win(0, 7, 29), win(4, 7, 29), win(5, 16, 40), win(5, 56, 80), win(5, 110, 134), win(5, 146, 170), win(11, 20, 44), win(11, 56, 80), win(11, 110, 134), win(11, 150, 174), win(2, 18, 46), win(8, 18, 46), door(6, 8, 28, 'b', 1), door(10, 8, 28, 'a', 1), win(1, 24, 48), win(3, 28, 52), win(7, 26, 50), win(9, 26, 50)])],
    partitions: 'M0 77H8M26 77H36M100 77H110M128 77H136M0 113H8M26 113H36M100 113H110M128 113H136',
    furniture: furn, plants: '',
    clip: shell.d,
    strokes: [new Track([18, -8], [['L', 18, 198]]), new Track([14, 95], [['L', 122, 95]]), new Track([118, -8], [['L', 118, 198]])],
    axis: 68,
  };
}

export const letters = { A: A(), Y: Y(), U: U(), S: S(), H: H() };
