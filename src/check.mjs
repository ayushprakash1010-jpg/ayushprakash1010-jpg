// Refuses to publish a broken page. Run it with: node src/check.mjs
// Add --links to also open every link in the README.
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => fs.readFileSync(new URL(path, root), 'utf8');
const problems = [];
const expect = (ok, message) => ok || problems.push(message);

/** Strict enough to catch anything a browser's XML parser would reject. */
function malformed(xml) {
  const open = [];
  let at = 0, roots = 0;
  const text = (s) => {
    if (s.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, '').includes('&')) return 'has a bare &';
    return !open.length && s.trim() ? 'has text outside the root' : null;
  };
  while (at < xml.length) {
    const lt = xml.indexOf('<', at);
    const bad = text(xml.slice(at, lt < 0 ? xml.length : lt));
    if (bad) return bad;
    if (lt < 0) break;
    const tag = /^<(\/?)([A-Za-z][\w:-]*)((?:\s+[A-Za-z_:][\w:.-]*="[^"<]*")*)\s*(\/?)>/.exec(xml.slice(lt, lt + 60_000));
    if (!tag) return `has a broken tag near "${xml.slice(lt, lt + 40)}"`;
    const [whole, closing, name, attrs, empty] = tag;
    const names = [...attrs.matchAll(/([\w:.-]+)="([^"]*)"/g)];
    if (new Set(names.map((m) => m[1])).size !== names.length) return `repeats an attribute on <${name}>`;
    if (names.some((m) => text(`${m[2]}`.trim() && open.length ? m[2] : ''))) return `has a bare & on <${name}>`;
    if (closing) { if (open.pop() !== name) return `closes </${name}> out of order`; }
    else {
      if (!open.length && roots++) return 'has two roots';
      if (!empty) open.push(name);
    }
    at = lt + whole.length;
  }
  return open.length ? `never closes <${open.at(-1)}>` : null;
}

const readme = read('README.md');
const drawings = [...readme.matchAll(/<img src="assets\/([a-z]+)-light\.svg"/g)].map((m) => m[1]);
expect(drawings.length === 8, `README.md shows ${drawings.length} drawings, not 8`);

const wanted = drawings.flatMap((n) => ['dark', 'light', 'narrow-dark', 'narrow-light'].map((v) => `${n}-${v}.svg`));
const found = fs.readdirSync(new URL('assets/', root));
for (const f of found) expect(wanted.includes(f), `assets/${f} is not used`);
for (const f of wanted) {
  if (!found.includes(f)) { problems.push(`assets/${f} is missing`); continue; }
  const svg = read(`assets/${f}`), fault = malformed(svg), say = (m) => `assets/${f} ${m}`;
  expect(!fault, say(fault));
  expect(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+" height="\d+" viewBox="0 0 \d+ \d+"/.test(svg), say('has no fixed size'));
  expect(!/<(script|foreignObject|image|text|iframe|a)\b|@import|@font-face|\son\w+=|(?:=\"|url\()\s*(?:javascript|data):/i.test(svg), say('contains something GitHub would block or a font it would not load'));
  expect(!svg.replace('http://www.w3.org/2000/svg', '').includes('://'), say('points outside itself'));
  for (const [, id] of svg.matchAll(/url\(#([\w-]+)\)/g)) expect(svg.includes(`id="${id}"`), say(`uses #${id}, which it does not define`));
  expect(!/NaN|undefined|Infinity|\[object/.test(svg), say('contains a value that is not a number'));
  expect(svg.includes('prefers-reduced-motion'), say('ignores reduced motion'));
  expect(/<title id="t">[^<]{10,}<\/title><desc id="d">[^<]{40,}<\/desc>/.test(svg), say('has no description'));
  const used = new Set([...svg.matchAll(/animation:\s*([a-z][\w-]*)/g)].map((m) => m[1]).filter((n) => n !== 'none'));
  for (const name of used) expect(svg.includes(`@keyframes ${name}{`), say(`uses the animation ${name}, which it does not define`));
  expect(svg.length < 120_000, say(`weighs ${Math.round(svg.length / 1024)} KB`));
}

for (const [, alt] of readme.matchAll(/<img [^>]*alt="([^"]*)"/g)) expect(alt.length > 40, 'README.md has an image without a description');
expect((readme.match(/<img /g) ?? []).length === (readme.match(/<img [^>]*alt="/g) ?? []).length, 'README.md has an image without alt text');
const targets = [...readme.matchAll(/\]\(([^)\s]+)\)|(?:href|src|srcset)="([^"]+)"/g)].map((m) => m[1] ?? m[2]);
for (const t of targets) {
  if (/^(https:\/\/|mailto:)/.test(t)) continue;
  if (/^[a-z]+:/i.test(t)) problems.push(`README.md has an odd link: ${t}`);
  else expect(fs.existsSync(new URL(t, root)), `README.md points to ${t}, which is not there`);
}
expect(!/\b(TODO|FIXME|TBD|lorem|your[-_]?(name|username|email))\b|example\.com/i.test(readme), 'README.md still has a placeholder');

const data = JSON.parse(read('data/github.json')), { days, total, activeDays } = data.contributions;
expect(total > 0, 'data/github.json holds no contributions at all, so the calendar was not read properly');
const age = (day) => (Date.now() - Date.parse(`${day}T00:00Z`)) / 86_400_000; // a fresh calendar ends today or yesterday
expect(age(data.updated) < 4, `data/github.json stops at ${data.updated}. Run node src/fetch.mjs; if that cannot reach GitHub, the numbers are out of date`);
expect(data.mergedPullRequests === null || age(data.mergedOn) < 4, `the pull request count was last confirmed on ${data.mergedOn}. If a large fall is real, fetch with ACCEPT_DROP=true`);
expect(days.length >= 365 && days.every(([d, n], i) => Number.isInteger(n) && n >= 0 && (!i || d > days[i - 1][0])), 'data/github.json does not hold a full year in order');
expect(days.reduce((a, [, n]) => a + n, 0) === total && days.filter(([, n]) => n).length === activeDays, 'data/github.json does not add up');
expect(readme.includes(`${total.toLocaleString('en-US')} contributions on ${activeDays} days`), 'README.md shows old numbers');

if (process.argv.includes('--links')) {
  const links = [...new Set(targets.filter((t) => t.startsWith('https:')))];
  await Promise.all(links.map(async (url) => {
    const status = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (link check)' }, signal: AbortSignal.timeout(20_000) }).then((r) => r.status, (e) => e.message);
    const shy = status === 999; // LinkedIn's answer to anything that is not a person with a browser
    console.log(`${status}  ${url}${shy ? '  (open this one by hand)' : ''}`);
    expect(shy || (Number.isInteger(status) && status < 500 && ![404, 410].includes(status)), `${url} answered ${status}`);
  }));
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exitCode = 1;
} else console.log(`${wanted.length} drawings and the README are in order.`);
