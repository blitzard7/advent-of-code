/**
 * Advent of Code 2026 · Day 2
 * https://adventofcode.com/2026/day/2
 *
 * Your solution. `pnpm solve` calls part1 and part2 with your puzzle input as
 * one string (already cleaned up: \n line endings, no trailing newline) and
 * prints whatever they return, a number or a string.
 *
 * Check against the example from the puzzle text, then run on your input:
 *
 *     pnpm solve 2026 2 --example
 *     pnpm solve 2026 2
 *
 * The starter code only counts lines. Replace it.
 *
 * @module
 */

export function part1(input: string) {
  return getDistance(input);
}

export function part2(input: string) {
  const redMarkers = countMarkers(input, "r");
  const orangeMarkers = countMarkers(input, "o");
  const yellowMarkers = countMarkers(input, "y");
  const greenMarkers = countMarkers(input, "g");
  const blueMarkers = countMarkers(input, "b");
  const violetMarkers = countMarkers(input, "v");

  const newInput =
    "r".repeat(redMarkers) +
    "v".repeat(violetMarkers) +
    "b".repeat(blueMarkers) +
    "g".repeat(greenMarkers) +
    "y".repeat(yellowMarkers) +
    "o".repeat(orangeMarkers);

  return getDistance(newInput);
}

function countMarkers(input: string, color: string) {
  let total = 0;

  [...input].forEach((c) => {
    if (c === color) {
      total++;
    }
  });

  return total;
}

function getDistance(input: string) {
  const colorMarkers = ["r", "o", "y", "g", "b", "v"];
  let currentPosition = 0;
  let totalDistance = 0;

  for (const color of input.trim()) {
    const target = colorMarkers.indexOf(color);

    // if target equals currentposition add the total distance (full loop)
    if (target === currentPosition) {
      totalDistance += 6;
    } else {
      // add 6 to ensure positive number
      totalDistance += (target - currentPosition + 6) % 6;
    }
    currentPosition = target;
  }

  return totalDistance;
}
