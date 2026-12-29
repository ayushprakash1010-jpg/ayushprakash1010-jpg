// Draws every sheet into assets/ and brings the numbers in README.md up to date.
// Run it with: node src/build.mjs
import fs from 'node:fs';
import { themes } from './lib/theme.mjs';
import { plan } from './drawings/plan.mjs';
import { buildmetric } from './drawings/buildmetric.mjs';
import { tenderproof } from './drawings/tenderproof.mjs';
import { pulse } from './drawings/pulse.mjs';
import { questedge } from './drawings/questedge.mjs';
import { newsroom } from './drawings/newsroom.mjs';
import { section } from './drawings/section.mjs';
import { elevation } from './drawings/elevation.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => fs.readFileSync(new URL(path, root), 'utf8').replace(/\r\n/g, '\n');
const write = (path, text) => {
  const url = new URL(path, root);
  if (fs.existsSync(url) && fs.readFileSync(url, 'utf8') === text) return 0;
  fs.writeFileSync(url, text);
  return 1;
};

const data = JSON.parse(read('data/github.json'));
const stack = JSON.parse(read('data/stack.json'));
const drawings = { plan, buildmetric, tenderproof, pulse, questedge, newsroom, section, elevation };
const alts = {};
let changed = 0;

fs.mkdirSync(new URL('assets/', root), { recursive: true });
for (const [name, draw] of Object.entries(drawings)) {
  for (const narrow of [false, true]) {
    for (const theme of Object.values(themes)) {
      const sheet = draw({ theme, narrow, data, stack });
      if (!narrow) alts[name] = sheet.desc;
      changed += write(`assets/${name}${narrow ? '-narrow' : ''}-${theme.name}.svg`, sheet.toString());
    }
  }
}

// The README keeps its own words. Only the image descriptions and the line of numbers are written here.
const count = (n) => n.toLocaleString('en-US');
const { total, activeDays, longestRun } = data.contributions;
const day = new Date(`${data.updated}T00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const merged = data.mergedPullRequests ? ` and ${count(data.mergedPullRequests)} merged public pull requests` : '';
const year = `${count(total)} contributions on ${activeDays} days${merged}. The longest run was ${longestRun} days in a row. Counted on ${day}.`;

const quote = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let page = read('README.md');
for (const [name, alt] of Object.entries(alts)) {
  const image = new RegExp(`(<img src="assets/${name}-light\\.svg"[^>]* alt=")[^"]*(")`);
  if (!image.test(page)) throw new Error(`README.md does not show the ${name} drawing.`);
  page = page.replace(image, (_, before, after) => before + quote(alt) + after);
}
const numbers = /(<!-- year -->\n\n)[^]*?(\n\n<!-- \/year -->)/;
if (!numbers.test(page)) throw new Error('README.md has lost its <!-- year --> markers.');
changed += write('README.md', page.replace(numbers, (_, before, after) => before + year + after));

console.log(changed ? `${changed} files changed.` : 'Nothing changed.');
