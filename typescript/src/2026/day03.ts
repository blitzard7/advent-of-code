/**
 * Advent of Code 2026 · Day 3
 * https://adventofcode.com/2026/day/3
 *
 * Your solution. `pnpm solve` calls part1 and part2 with your puzzle input as
 * one string (already cleaned up: \n line endings, no trailing newline) and
 * prints whatever they return, a number or a string.
 *
 * Check against the example from the puzzle text, then run on your input:
 *
 *     pnpm solve 2026 3 --example
 *     pnpm solve 2026 3
 *
 * The starter code only counts lines. Replace it.
 *
 * @module
 */
import { lines } from "../lib/parse.ts";

export function part1(input: string) {
  const rows = lines(input);
  const rowCount = rows.length;
  let squareCount = 0;

  for (let row = 0; row < rowCount; row++) {
    let c1 = rows[row].indexOf("#");

    // iterating over rows to gather col 1 and col 2 (topLeft and topRight) trees
    // stop when there is no tree found
    while (c1 !== -1) {
      let c2 = rows[row].indexOf("#", c1 + 1);

      while (c2 !== -1) {
        const edge = c2 - c1;

        // get the bottomRow index
        const bottomRow = row + edge;
        const inBounds = bottomRow < rowCount;
        const bottomLeft = inBounds && rows[bottomRow][c1];
        const bottomRight = inBounds && rows[bottomRow][c2];

        // if bottomLeft and bottomRight contains a tree we know we have a square
        if (bottomLeft === "#" && bottomRight === "#") {
          squareCount++;
        }

        c2 = rows[row].indexOf("#", c2 + 1);
      }

      c1 = rows[row].indexOf("#", c1 + 1);
    }
  }

  return squareCount;
}

export function part2(input: string) {
  const rows = lines(input);

  return rows.length;
}
