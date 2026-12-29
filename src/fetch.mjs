// Refreshes data/github.json. With a token it asks GitHub's GraphQL API; without one it reads the
// public contribution calendar. If GitHub cannot be reached, the last good data stays in place, and
// check.mjs complains once that data is a few days old. If GitHub answers with numbers that cannot be
// right, nothing is written and this fails. Set ACCEPT_DROP=true when a large fall is real.
import fs from 'node:fs';

// On GitHub this is whoever owns the repository, so the numbers follow a change of username.
const LOGIN = process.env.GITHUB_REPOSITORY_OWNER || 'ayushprakash1010-jpg';
const TOKEN = process.env.GITHUB_TOKEN || '';
const ACCEPT_DROP = process.env.ACCEPT_DROP === 'true';
const FILE = new URL('../data/github.json', import.meta.url);
const headers = { 'user-agent': 'profile-readme', ...(TOKEN && { authorization: `Bearer ${TOKEN}` }) };

// On GitHub these show up on the run's page, not only deep in its log.
const say = (level, text) => (process.env.GITHUB_ACTIONS ? console.log(`::${level}::${text}`) : console.error(text));

/** A reply that arrived but cannot be right. */
class Implausible extends Error {}

/** Totals over 12 months move by a day's work at a time, so losing a quarter at once means a bad reply. */
function plausible(now, before, what) {
  if (ACCEPT_DROP || !before) return;
  if (now < before * 0.75) throw new Implausible(`${what} fell from ${before} to ${now}. If that is real, run this again with ACCEPT_DROP=true.`);
}

async function request(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { ...headers, ...options.headers }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${new URL(url).pathname} answered ${res.status}`);
  return res;
}

async function calendarFromApi() {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
    totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await request('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login: LOGIN } }) });
  const body = await res.json();
  if (body.errors) throw new Error(body.errors[0].message);
  const calendar = body.data.user.contributionsCollection.contributionCalendar;
  return calendar.weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount]));
}

async function calendarFromPage() {
  const html = await (await request(`https://github.com/users/${LOGIN}/contributions`)).text();
  const dates = new Map();
  for (const [cell] of html.matchAll(/<td\b[^>]*data-date[^>]*>/g)) {
    dates.set(cell.match(/\bid="([^"]+)"/)?.[1], cell.match(/data-date="([^"]+)"/)[1]);
  }
  const days = [];
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
    if (!dates.has(id)) continue;
    const count = /^(No|[\d,]+) contributions? on /.exec(text.trim())?.[1];
    if (!count) throw new Error(`the calendar is worded in a new way: "${text.trim().slice(0, 60)}"`);
    days.push([dates.get(id), count === 'No' ? 0 : Number(count.replace(/,/g, ''))]);
  }
  return days.sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

async function mergedPullRequests(since) {
  const q = encodeURIComponent(`is:pr is:merged is:public author:${LOGIN} merged:>=${since}`);
  const body = await (await request(`https://api.github.com/search/issues?q=${q}&per_page=1`)).json();
  if (body.incomplete_results !== false) throw new Error('GitHub gave up before the search was complete');
  if (!Number.isInteger(body.total_count)) throw new Error('the search came back without a count');
  plausible(body.total_count, previous?.mergedPullRequests, 'Merged pull requests');
  return body.total_count;
}

async function firstThatWorks(sources) {
  let wrong = null;
  for (const [name, source] of sources) {
    try {
      const days = await source();
      if (days.length < 365) throw new Implausible(`only ${days.length} days came back`);
      const total = days.reduce((sum, [, n]) => sum + n, 0);
      if (!total && !ACCEPT_DROP) throw new Implausible('every day came back as zero');
      plausible(total, previous?.contributions.total, 'Contributions');
      console.log(`Calendar read from the ${name}.`);
      return days;
    } catch (error) {
      say('warning', `${name}: ${error.message}`);
      if (error instanceof Implausible) wrong = error;
    }
  }
  if (wrong) throw wrong;
  return null;
}

async function main() {
  const days = await firstThatWorks([...(TOKEN ? [['GraphQL API', calendarFromApi]] : []), ['public calendar', calendarFromPage]]);
  if (!days) {
    if (!previous) throw new Error('GitHub could not be reached and there is no earlier data to fall back on.');
    say('warning', `No usable answer from GitHub. Keeping the data from ${previous.updated}.`);
    return;
  }

  const total = days.reduce((sum, [, n]) => sum + n, 0), updated = days.at(-1)[0];
  let run = 0, longest = 0;
  for (const [, n] of days) {
    run = n ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // The count keeps the day it was last confirmed, so an old one cannot pass as new.
  let merged = { count: previous?.mergedPullRequests ?? null, on: previous?.mergedOn ?? previous?.updated ?? null };
  try {
    merged = { count: await mergedPullRequests(days[0][0]), on: updated };
  } catch (error) {
    say('warning', `Pull requests: ${error.message.replace(/\.$/, '')}. Keeping ${merged.count} from ${merged.on}.`);
  }
  const activeDays = days.filter(([, n]) => n).length;
  const next = { updated, contributions: { total, activeDays, longestRun: longest, days }, mergedPullRequests: merged.count, mergedOn: merged.on };
  fs.writeFileSync(FILE, `${JSON.stringify(next).replace(/\],\[/g, '],\n[')}\n`);
  console.log(`${total} contributions over ${activeDays} active days, longest run ${longest}, ${merged.count} merged public pull requests.`);
}

const previous = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : null;
await main().catch((error) => {
  say('error', `Nothing was written. ${error.message}`);
  process.exitCode = 1;
});
