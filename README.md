# 🎄 Advent of Code

My solutions for [Advent of Code](https://adventofcode.com) in TypeScript and the small
setup I built around them: one command creates a new day, each solution gets checked on
the puzzle's example first and accepted answers stay checkable later on.

## Solutions

- **2026:** [`typescript/src/2026/`](typescript/src/2026/)
  Each day is a `dayNN.ts` with `part1`, `part2` and a link to its puzzle. Puzzle
  texts and inputs aren't included, as Advent of Code [asks](https://adventofcode.com/about)
  people not to share them.

## Setup

With Node 24 and pnpm installed:

```bash
cd typescript
pnpm install
```

A `.env` in the repo root is just for downloading inputs, which differ for every player.
It holds two settings and is best readable only by its owner:

- `AOC_SESSION`: the `session` cookie from adventofcode.com (browser DevTools -> Cookies).
  It stays valid for about a month and works like a login, so it's best kept private.
- `AOC_USER_AGENT`: an email address, so the AoC team can get in touch if needed.
  Inputs can also be saved by hand into `inputs/<year>/<dd>/input.txt` - then the cookie
  isn't needed at all.

## Solving a puzzle

Puzzles unlock at 06:00 Central European time. Each one follows the same loop: get the
idea right on the example from the puzzle text, then run it on the real input.

```
pnpm new                     creates today's day, downloads the input
   │
   ▼
paste the example            into example.txt
   │
   ▼
pnpm solve 2026 1 --example  code until it matches the puzzle's answer ◄────┐
   │                                                                        │
   ▼                                                                        │
pnpm solve 2026 1            runs on the input, then submit                 │
   │                                                                        │
   ├─ wrong ────────────────────────────────────────────────────────────────┤
   ├─ part 1 right: part 2 unlocks ─────────────────────────────────────────┘
   │
   ▼  part 2 right
pnpm solve 2026 1 --save     keeps both answers for ✓/✗
```

A few details:

- The example goes into `inputs/2026/01/example.txt`. If part 2 has its own example, it
  goes into `example2.txt` and `--example` uses it for part 2.
- `--save` stores what both parts return, so it's best run once part 2 is done too.

## Commands

Run inside `typescript/`. Without a year and day, `new` and `input` use today's puzzle.

| Command                                    | What it does                                              |
| ------------------------------------------ | --------------------------------------------------------- |
| `pnpm new [year day]`                      | Creates a day and downloads its input                     |
| `pnpm input [year day]`                    | Just downloads the input, e.g. when `pnpm new` couldn't   |
| `pnpm solve`                               | Runs every day of the current event, with timings and ✓/✗ |
| `pnpm solve year`                          | Runs every day of that year                               |
| `pnpm solve year day`                      | Runs one day                                              |
| `pnpm solve year day --example`            | Runs it on the example instead                            |
| `pnpm solve year day --save`               | Also stores the answers in `answers.txt`                  |
| `pnpm test:watch [filter]`                 | Reruns tests on every save, e.g. `parse`                  |
| `pnpm test`, `typecheck`, `lint`, `format` | The usual checks                                          |

## How it's built

```
advent-of-code/
├── inputs/                    puzzle data, not committed (see inputs/README.md)
└── typescript/
    ├── src/<year>/            the solutions
    ├── src/lib/               shared helpers and their tests
    ├── templates/             what `pnpm new` copies for each day
    └── tools/                 each file with its .test.ts next to it
        ├── cli.ts             the commands: new, input, solve
        ├── puzzle.ts          which puzzle: calendar and arguments
        ├── files.ts           where a puzzle's files live, reading and writing them
        └── download.ts        downloading the input from adventofcode.com
```

A few choices behind the setup:

- Node runs the `.ts` files directly, so there's no build step.
- Tests cover the shared helpers in `src/lib/`, following Arrange, Act, Assert with small
  made-up inputs. The days themselves are checked with `--example` and the saved answers.
- `inputs/` and `.env` sit outside `typescript/`, so another language could share them.
- Biome takes care of formatting and linting. CI runs type checks, tests and lint on
  pushes to `main`.
- Downloads follow the
  [r/adventofcode automation guidelines](https://www.reddit.com/r/adventofcode/wiki/faqs/automation)
  (see `tools/download.ts`): each input is fetched once and cached, only
  when asked for and after the puzzle unlocks, with the email from `AOC_USER_AGENT`.
- The cookie stays with adventofcode.com: downloads don't follow redirects and
  `pnpm solve` doesn't read `.env`.
