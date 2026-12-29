# How the drawings are made

Every picture on the profile page is an SVG written by the scripts in this folder. There is nothing to
install: Node 20 or newer is enough.

```bash
node src/fetch.mjs     # get the latest numbers from GitHub
node src/build.mjs     # draw everything into assets/ and update the numbers in README.md
node src/check.mjs     # look for broken files, links and text (add --links to open every link)
node src/preview.mjs   # show the page as GitHub would, in preview/index.html
```

[The Redraw workflow](../.github/workflows/redraw.yml) runs the first three every day and after every
change in this folder. It commits only when a drawing or a number has changed.

It would rather show yesterday's numbers than wrong ones:

- If GitHub cannot be reached, the last good numbers stay. After four days the check fails, so it gets noticed.
- If the calendar comes back empty, or a quarter smaller than before, nothing is written and the run fails.
- If the pull request search is cut short or drops that far, the last confirmed count stays.
- If a large fall is real, run Redraw by hand and tick "Accept a large fall in the numbers".

## What is where

| Place | What it holds |
|---|---|
| `drawings/` | One file for each drawing. Each exports a function that takes a theme and a size. |
| `lib/sheet.mjs` | Collects shapes, text and keyframes and writes the SVG. |
| `lib/loop.mjs` | Turns "show this from second 2 to second 5" into CSS keyframes. |
| `lib/lettering.mjs` | Draws text as pen strokes, so no font has to load. |
| `lib/geometry.mjs` | Walls with real openings, cut from lines and arcs. |
| `../data/stack.json` | Which project uses which tool. Edited by hand. |
| `../data/github.json` | The contribution calendar. Written by `fetch.mjs`. |

## Rules the drawings follow

- Each drawing exists four times: dark and light, wide and phone.
- The hero says everything from its first frame. Its motion only lights the letters.
- No box is ever blank. If an answer has not arrived yet, the box says what it is waiting for.
- The shapes are drawn finished, and animation only adds motion. Someone who has asked their computer for
  less motion sees the complete drawing, standing still.
- Yellow means checked. Red means a person has to look.
- In the README, the phone sources are written `prefers-color-scheme:dark`, without a space. GitHub rewrites
  the spelling with a space when a visitor picks a theme by hand, and would then show phone art on a desktop.

The lettering comes from Routed Gothic by Darren Embry. [Its licence](lib/lettering.LICENSE.md) applies to
`lib/lettering.json`.
