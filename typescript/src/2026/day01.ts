/**
 * Advent of Code 2026 · Day 1
 * https://adventofcode.com/2026/day/1
 *
 * Your solution. `pnpm solve` calls part1 and part2 with your puzzle input as
 * one string (already cleaned up: \n line endings, no trailing newline) and
 * prints whatever they return, a number or a string.
 *
 * Check against the example from the puzzle text, then run on your input:
 *
 *     pnpm solve 2026 1 --example
 *     pnpm solve 2026 1
 *
 * The starter code only counts lines. Replace it.
 *
 * @module
 */
import { countOccurrences } from "../lib/arrayUtils.ts";
import { lines } from "../lib/parse.ts";

export function part1(input: string): number {
  const converted = convertInputToNumbers(input);
  const [contraptions, gizmos, apparatuses] = getThreeMostCommonValues("desc", converted);

  const multiplied = contraptions * gizmos * apparatuses;
  return multiplied;
}

export function part2(input: string): number {
  const converted = convertInputToNumbers(input);
  const [thingamabobs, thingamajigs, screws] = getThreeMostCommonValues("asc", converted);
  const multiplied = thingamabobs * thingamajigs * screws;
  return multiplied;
}

function convertInputToNumbers(input: string): number[] {
  const rows = lines(input);
  const converted = rows.map((row) => parseInt(row));
  return converted;
}

/**
 * Gets the three most common nummeric values from the input rows,
 * sorted in the specified direction (asc, desc).
 */
function getThreeMostCommonValues(sortingDirection: "asc" | "desc", rows: number[]): number[] {
  const commonValues = countOccurrences(rows);
  const sortedValues = [...commonValues.entries()].sort((a, b) =>
    sortingDirection === "asc" ? a[1] - b[1] : b[1] - a[1],
  );
  return sortedValues.slice(0, 3).map(([key]) => key);
}
