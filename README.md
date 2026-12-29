<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/plan-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/plan-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/plan-dark.svg">
  <img src="assets/plan-light.svg" width="100%" alt="Ayush Prakash, full-stack developer, New Delhi, B.Tech CSE, VIT. I build software that shows its work. The letters A Y U S H drawn as the floor plan of one building. Each letter is a project: BuildMetric measures drawings; TenderProof checks tenders; Pulse polls the room; QuestEdge hires by referral; GCC Quest drafts the news.">
</picture>

I'm **Ayush Prakash**, a full-stack developer in New Delhi, and **I build software that shows its work**. Most of it turns messy documents into decisions that people have to stand behind: a bill of quantities, a bid, a hire.

AI can read and suggest, code does the arithmetic, and a person signs off. The plan above is five projects, one for each letter.

**Open to:** full-stack and AI engineering roles, full-time or internship, and select freelance product builds.

**Try one now:** [Pulse](https://questliv.com) puts live polls on the big screen, and people answer from their phones without an account. Press "Watch demo" to see it run.

**Reach me:** [ayushprakash1010@gmail.com](mailto:ayushprakash1010@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ayush-prakash-822752245)

## Five projects

### BuildMetric

Turns construction drawings into measurement sheets in Excel, in the Nos × L × B × H format that billing engineers already use. Code works out every quantity and links it to the wall, room or opening it came from. If the drawing leaves out a size, the line asks for review instead of guessing.

<a href="https://github.com/ayushprakash1010-jpg/BuildMetric">
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/buildmetric-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/buildmetric-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/buildmetric-dark.svg">
  <img src="assets/buildmetric-light.svg" width="100%" alt="A floor plan of one room beside a measurement sheet. The floor, a wall and a door light up in turn and each fills one row. The window has no height on the drawing, so its row asks for review instead of guessing.">
</picture>
</a>

[Code](https://github.com/ayushprakash1010-jpg/BuildMetric) · Python, FastAPI, PyMuPDF, ezdxf, Shapely · about 1,500 automated tests

### TenderProof

Finds public tenders for civil contractors in India, from 15 official sources, and works out whether a firm can bid. Two AIs read each condition separately. A number is shown only when both agree, next to the sentence it came from, and the check against the firm's own figures is plain arithmetic.

<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/tenderproof-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/tenderproof-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/tenderproof-dark.svg">
  <img src="assets/tenderproof-light.svg" width="100%" alt="A sample tender page. Two separate AI readings of a marked sentence both find 2.4 crore rupees, so the value is shown with its page and sentence. For the next sentence they read 5 years and 7 years, so no value is shown, only the sentence.">
</picture>

Private code, in preview · Next.js, TypeScript, PostgreSQL, Python, Tesseract · about 1,300 automated tests

### Pulse

Live polls, quizzes, word clouds and Q&A for meetings, classrooms and events, including from inside Zoom, Teams and Google Meet. When a whole room votes at once, Pulse waits for a pause of 250 milliseconds and then sends one update, not one for every vote.

<a href="https://questliv.com">
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/pulse-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/pulse-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/pulse-dark.svg">
  <img src="assets/pulse-light.svg" width="100%" alt="An audience seated in a fan. Votes leave the seats in bursts and meet at one point, which waits 250 milliseconds and then sends a single update to the screen, where three poll bars grow.">
</picture>
</a>

[Live site](https://questliv.com) · [Code](https://github.com/ayushprakash1010-jpg/interactive-engagement-app) · Next.js, NestJS, MongoDB, Socket.IO, Redis

### QuestEdge

A hiring marketplace built on referrals, for companies, recruiters and candidates. A company cannot move a referral forward until the candidate has said yes, and the server enforces that, not just the screen. AI can advise on a candidate, but people decide.

<a href="https://www.questedge.in">
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/questedge-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/questedge-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/questedge-dark.svg">
  <img src="assets/questedge-light.svg" width="100%" alt="A plan of five rooms in a row: asked first, under review, shortlisted, interview, hired. The door out of the first room is shut until the candidate agrees to be referred. One candidate says yes and walks through to hired. The next says no, and the door never opens.">
</picture>
</a>

[Live site](https://www.questedge.in) · [Code](https://github.com/ayushprakash1010-jpg/questedge) · NestJS, Prisma, PostgreSQL, Next.js, FastAPI

### GCC Quest

Follows news about global companies opening capability centres in India and drafts LinkedIn posts about it. It drops repeats, scores each story for impact from 1 to 10, and drafts the ones at 8 or more, plus the few that AI picks in a daily news search. Nothing is scheduled until a person approves it.

<a href="https://gcc-quest-web.vercel.app">
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/newsroom-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/newsroom-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/newsroom-dark.svg">
  <img src="assets/newsroom-light.svg" width="100%" alt="Headlines ride along a belt. A headline that was seen before drops into a bin of repeats. Any story with an impact below 8 out of 10 drops out too. The rest are drafted by AI and stop at a desk. One draft is approved and lands on a calendar, the next waits for a person.">
</picture>
</a>

[Live site](https://gcc-quest-web.vercel.app) · [Code](https://github.com/ayushprakash1010-jpg/gcc-quest) · NestJS, BullMQ, Qdrant, PostgreSQL, Next.js, Gemini

The same engine also runs [Ignova Bot](https://ignova-bot.vercel.app), which writes industry posts for a consulting firm, and [India BizIntel](https://india-biz-intel.vercel.app), which tracks company news.

## The stack

<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/section-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/section-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/section-dark.svg">
  <img src="assets/section-light.svg" width="100%" alt="A building in section with a floor for each part of the stack. Each lit window is one of 17 projects. Interface: React 14, Tailwind CSS 10, TypeScript 8, Next.js 7. Services: NestJS 5, Python 4, FastAPI 3, Auth0 2, Socket.IO 1. AI: Gemini 7, Qdrant 3, Tesseract 2, PyMuPDF 2, MediaPipe 2. Queues: Redis 5, BullMQ 3, pg-boss 1. Data: PostgreSQL 6, Prisma 4, Amazon S3 3, MongoDB 1. Foundations: GitHub Actions 7, Docker 7, Jest 5, Playwright 3, Vitest 2, pytest 2.">
</picture>

Each window is a project that really uses the tool, counted from its code. [The full list](data/stack.json) names them.

## The last 12 months

<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme:dark)" srcset="assets/elevation-narrow-dark.svg">
  <source media="(max-width: 640px)" srcset="assets/elevation-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/elevation-dark.svg">
  <img src="assets/elevation-light.svg" width="100%" alt="One building for each week, taller for busier weeks. Each lit window is 5 contributions. 2,188 contributions in all; the busiest week had 283.">
</picture>

<!-- year -->

2,188 contributions on 134 days and 212 merged public pull requests. The longest run was 28 days in a row. Counted on 29 December 2026.

<!-- /year -->

## Also built

- **Websites:** [Ignova Consulting](https://www.ignovaconsulting.com), [Monterra Realty](https://monterrareality.com) and [Bharat Sutram Foundation](https://bharatsutram.com)
- **Experiments:** an [eye-gaze communication board](https://github.com/ayushprakash1010-jpg/Health-Tracking), where a webcam follows your eyes and a ring fills around Water, Food, Help or Emergency while you look at it, and [MedBot](https://github.com/ayushprakash1010-jpg/MedBot), which answers health questions about a photo

## Get in touch

Hiring, or have a product to build? Write to [ayushprakash1010@gmail.com](mailto:ayushprakash1010@gmail.com) or find me on [LinkedIn](https://www.linkedin.com/in/ayush-prakash-822752245).

<sub>Every drawing here is generated by [the code in this repository](src) and redrawn daily from GitHub's own numbers.</sub>
