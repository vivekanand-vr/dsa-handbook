# DSA Handbook

A static site built from the C++ files and notes in this repository. The repo stays the only source: nothing is copied by hand.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm test           # parser, visualization and tracker tests
npm run check      # types
npm run check:links   # after a build: every internal link and anchor
```

To host under a sub-path: `BASE=/some-path npm run build`.

## Publish

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) builds and checks the site on every push that touches the solutions, the notes or this folder. Pushes to the default branch are also published to GitHub Pages, under a path named after the repo.

One setting has to be made once: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

## Add a problem

1. Add the `.cpp` file to its module folder in the usual format (`// Q:`, `Approach:`, `Algorithm Steps`, complexity, code, `DRY RUN`).
2. Run `npm run outputs` to record what the program prints. This needs `g++`; set `GXX` to choose a compiler. Skipping it only leaves out the output section.
3. Run `npm run dev` or `npm run build`. The page, sidebar, search and links appear by themselves. While `dev` is already running, `npm run extract` picks up changes.
4. Add the page's address and its link on LeetCode or another judge to `src/data/links.json`. `npm test` fails if it is missing.
5. Add it to its pattern in `src/data/patterns.ts`, with a level. That puts it into practice sets. `npm test` fails if it is missing.
6. The new problem is now in the A2Z tracker, unless its module is a contest topic. If it answers a problem of the SDE sheet, set `page` on that row of `src/data/sde-sheet.json` too. If it belongs only there, also list it under `notInA2Z` in the same file.

In a dry run, each `-----` line starts a new slide and a `=====` banner starts a new section.

## Add a note

1. Write the markdown file in the module's `notes/` folder. Topic notes are named `01-Name.md` and have numbered sections (`## 1. Title`).
2. Add its pictures to `src/notes/sequences.ts` or `src/notes/structures.ts`: at least three panels, each with the number of the section it explains, and `run` with the id of the animation to embed. `src/notes/draw.ts` has the drawing functions. `npm test` fails if a note has no pictures or a panel points at a missing section.

The rest comes from the markdown. Lines such as `→ [file.cpp](…)` and the table of related problems become cards. The first text tree under "Which technique…" in the overview becomes the chooser.

## Tracker

There is one set of solutions and two trackers over it:

| Tracker | Problems | Grouped by | Comes from |
| --- | --- | --- | --- |
| `/tracker`, the A2Z sheet | 416 | module and folder | the folders themselves |
| `/tracker/sde`, the SDE sheet | 190 | the topics and parts of [Striver's SDE sheet](https://codolio.com/question-tracker/sheet/striver-sde-sheet) | `src/data/sde-sheet.json` |

Each tracker has its own progress and its own review list (`/tracker/review`, `/tracker/sde/review`). A problem in both is ticked in each one separately, and its page has a checkbox for each. `src/lib/sheets.ts` defines the sheets: a new one needs an entry in `SHEETS` and two small pages like those in `src/pages/tracker/sde/`.

In `sde-sheet.json`, `page` is the solution and `link` is where to solve the problem. A row without `page` is listed as having no solution yet. Links are the ones on the source sheet, except where that link is for a different problem than the title. The `id` of a row is what its progress is saved under, so do not change it.

A solved problem is due 5 days after the first time it was solved, then 10, 20, 40, 80 and 160 days after each later time, and every 160 days from there (`gapAfter` in `src/lib/progress.ts`). Unticking it takes it out, and ticking it again starts at 5 days.

Progress is kept in the browser's `localStorage`, so each browser and each address (`localhost` or the published site) has its own, and clearing the site's data clears it. In the A2Z tracker it is stored by page address: renaming a `.cpp` file starts that problem over.

## Study guide and practice

`/study` explains the method, `/practice` builds problem sets, and `/practice/quiz` asks for the pattern of a problem. All three use the same data:

| File | Holds |
| --- | --- |
| `src/data/patterns.ts` | every problem, sorted into patterns, with a level and the signal that points at the pattern |
| `src/data/roadmap.ts` | the stages of the study guide. A stage marked `extra` is for contests: its topics are left out of the A2Z tracker, and of practice sets unless chosen |
| `src/data/quiz.ts` | the quiz questions. The wrong answers are the `near` patterns of the right one, so `near` must not list one that would also work |
| `src/lib/practice.ts` | the rules: choice of problems, return dates, ranks, points and milestones |

A pattern is **solid** after three problems solved alone, one of them at least medium. It is **mastered** when one was also solved again after a week, and one with the pattern hidden. Patterns with fewer problems need all of them. Titles that name their method, marked with `=`, are kept out of sets with hidden patterns.

Levels are estimates close to those of LeetCode. Correct them in the file where they feel wrong. Practice progress is kept in `localStorage` under `dsa-practice`, apart from both trackers. The page can save it to a file and load it again. A note in the mistake log is stored with the result it belongs to.

## Add a visualization

A visualization is a function that turns inputs into a list of frames. Add one to a file in `src/viz/`:

- `file` names the C++ file, and the player then appears on that problem's page.
- `fns` says which functions to show, by how their first line starts.
- In `r.add(at, note, views, vars)`, `at` is a piece of the C++ line being run. `npm test` fails if no line matches, so an animation cannot drift from the code unnoticed.

- `examples` names more inputs to dry run, each as a `label` and the inputs it changes. They become buttons above the player.
- `check` returns a message when the inputs do not fit together, such as an unsorted array for a binary search.

Input kinds: `int`, `ints`, `text`, `tree` (level by level, with `null` for gaps) and `rows` (a matrix or a list of pairs, rows separated by `;`).

Views available: `array` (cells or bars), `stack`, `queue`, `map`, `list`, `tree`, `graph`, `grid`, `spans` (intervals on a number line). `row`, `out` and `binary` in `core.ts` build the common array views. `shared.ts` has the rest: a heap that draws itself, graph layout and input checks, disjoint sets, and tones for grids and DP tables.

Every run can also be read as a table under the player, one row per frame, so write each `note` as a full sentence.

Every module except DSA fundamentals and sorting is complete: `npm test` fails if a problem there has no visualization or fewer than four dry runs. For a new one, add a line to `scripts/viz-modules.test.ts` that works out the answer another way. The last frame must carry the result in `vars.ans`.

## When a solution changes

The site reads the `.cpp` files as they are, so changing a solution means changing its page too. Do it in the same change:

1. Find the player: search `src/viz/` for the file name.
2. Update `fns` if a function or class was added, renamed or removed. Matching uses the start of the line, so `class Trie {` is needed to skip `class TrieNode`.
3. Update every `at` that pointed at a line you changed. Add `@2`, `@3` and so on when the same line now appears more than once.
4. Reword any `note` that describes the old code, such as "nodes.push_back" after a switch to pointers.
5. Run `npm run outputs`, then `npm test`, `npm run check` and `npm run build`.

`npm test` catches an `at` with no matching line, but not one that still matches while meaning something else. Step through the changed player once in `npm run dev`.

## Layout

| Path | What it does |
| --- | --- |
| `scripts/catalog.ts` | folders and file names to modules, titles and URLs |
| `scripts/parse.ts` | one C++ file to structured content |
| `scripts/extract.ts` | writes `src/generated/content.json` (not committed) |
| `scripts/run-outputs.ts` | compiles and runs every file into `src/data/outputs.json` (committed) |
| `scripts/links.ts` | relative links in notes to site pages |
| `src/data/links.json` | where to solve each problem |
| `src/data/sde-sheet.json`, `src/lib/sheets.ts` | the SDE sheet, and the list of trackers |
| `src/lib/practice.ts`, `src/components/Practice.tsx`, `Quiz.tsx` | practice sets and the quiz |
| `src/lib/progress.ts`, `tracker.ts` | review dates, and the checkboxes on the page |
| `src/viz/` | visualizations |
| `src/components/Player.tsx`, `views.tsx` | the player and how each structure is drawn |
