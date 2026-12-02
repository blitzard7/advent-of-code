/**
 * Advent of Code __year__ · Day __day__
 * https://adventofcode.com/__year__/day/__day__
 *
 * Your solution. `pnpm solve` calls part1 and part2 with your puzzle input as
 * one string (already cleaned up: \n line endings, no trailing newline) and
 * prints whatever they return, a number or a string.
 *
 * Check against the example from the puzzle text, then run on your input:
 *
 *     pnpm solve __year__ __day__ --example
 *     pnpm solve __year__ __day__
 *
 * The starter code only counts lines. Replace it.
 *
 * @module
 */
import { lines } from "../lib/parse.ts";

export function part1(input: string) {
  const rows = lines(input);
  return rows.length;
}

export function part2(input: string) {
  const rows = lines(input);
  return rows.length;
}
