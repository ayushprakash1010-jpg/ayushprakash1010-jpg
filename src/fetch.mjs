// Refreshes data/github.json. With a token it asks GitHub's GraphQL API; without one it reads the
// public contribution calendar. If GitHub cannot be reached, the last good data stays in place.
import fs from 'node:fs';

// On GitHub this is whoever owns the repository, so the numbers follow a change of username.
const LOGIN = process.env.GITHUB_REPOSITORY_OWNER || 'ayushprakash1010-jpg';
const TOKEN = process.env.GITHUB_TOKEN || '';
const FILE = new URL('../data/github.json', import.meta.url);
const headers = { 'user-agent': 'profile-readme', ...(TOKEN && { authorization: `Bearer ${TOKEN}` }) };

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
    if (dates.has(id)) days.push([dates.get(id), Number.parseInt(text.replace(/,/g, ''), 10) || 0]);
  }
  return days.sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

async function mergedPullRequests(since) {
  const q = encodeURIComponent(`is:pr is:merged author:${LOGIN} merged:>=${since}`);
  return (await (await request(`https://api.github.com/search/issues?q=${q}&per_page=1`)).json()).total_count;
}

async function firstThatWorks(sources) {
  for (const [name, source] of sources) {
    try {
      const days = await source();
      if (days.length < 300) throw new Error(`only ${days.length} days came back`);
      return days;
    } catch (error) {
      console.warn(`${name}: ${error.message}`);
    }
  }
  return null;
}

const previous = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : null;
const days = await firstThatWorks([...(TOKEN ? [['GraphQL API', calendarFromApi]] : []), ['Public calendar', calendarFromPage]]);

if (!days) {
  if (!previous) throw new Error('GitHub could not be reached and there is no earlier data to fall back on.');
  console.warn(`Keeping the data from ${previous.updated}.`);
} else {
  const total = days.reduce((sum, [, n]) => sum + n, 0);
  let run = 0, longest = 0;
  for (const [, n] of days) {
    run = n ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  const merged = await mergedPullRequests(days[0][0]).catch((error) => {
    console.warn(`Pull requests: ${error.message}`);
    return previous?.mergedPullRequests ?? null;
  });
  const next = {
    updated: days.at(-1)[0],
    contributions: { total, activeDays: days.filter(([, n]) => n).length, longestRun: longest, days },
    mergedPullRequests: merged,
  };
  fs.writeFileSync(FILE, `${JSON.stringify(next).replace(/\],\[/g, '],\n[')}\n`);
  console.log(`${total} contributions over ${next.contributions.activeDays} active days, longest run ${longest}, ${merged} merged pull requests.`);
}
