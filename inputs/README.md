# Inputs

Puzzle data, one folder per puzzle (e.g. `inputs/2026/01/`). Only this README is
committed - everything else stays local, as Advent of Code
[asks](https://adventofcode.com/about) people not to share puzzle texts or inputs.

The folder sits outside `typescript/`, so another language could read the same files.

## The files

| File          | Created by                         | Used by                  |
| ------------- | ---------------------------------- | ------------------------ |
| `input.txt`   | `pnpm new` or `pnpm input`         | `pnpm solve`             |
| `example.txt` | `pnpm new` (empty), then pasted in | `pnpm solve --example`   |
| `answers.txt` | `pnpm solve --save`                | `pnpm solve`, for ✓ or ✗ |

- `input.txt` is the personal puzzle input. Every player gets a different one, so it's
  downloaded once and then reused.
- `example.txt` holds the small example from the puzzle text. Its answer is known, so
  `pnpm solve --example` can check an idea before it runs on the real input. Whitespace in examples
  can matter, so it's pasted as is - blank lines at the end don't matter. If part 2 has
  its own example, it goes into `example2.txt`.
- `answers.txt` keeps the accepted answers: line 1 for part 1, line 2 for part 2. With
  them, `pnpm solve 2026` shows ✓ or ✗ for every day, which helps after changing
  something shared like `src/lib/`. It lives next to `input.txt`, as an answer only fits
  that one input.

## Recreating the files

Everything here can be recreated from adventofcode.com:

- `input.txt`: `pnpm input 2026 1` downloads it again, or it can be saved from the
  puzzle's input page.
- `example.txt`: copied again from the puzzle text.
- `answers.txt`: each solved puzzle's page still shows the accepted answers.
