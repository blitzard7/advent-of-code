/**
 * Tests for solveDay in cli.ts, with small fake day files in the temporary folder
 * from vitest.setup.ts.
 *
 * @module
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { solveDay } from "./cli.ts";
import { dayFile, puzzleFile, readAnswers } from "./files.ts";

afterEach(() => vi.restoreAllMocks());

describe("solveDay", () => {
  const puzzle = { year: 2019, day: 1 };
  let output: string[];

  beforeEach(() => {
    output = [];
    vi.spyOn(console, "log").mockImplementation((line: string) =>
      output.push(line),
    );
  });

  test("prints answers with ✓/✗ against answers.txt and can save them", async () => {
    mkdirSync(path.dirname(dayFile(puzzle)), { recursive: true });
    writeFileSync(
      dayFile(puzzle),
      `export const part1 = (input) => input.split("\\n").length;
       export const part2 = (input) => input.length;`,
    );
    mkdirSync(path.dirname(puzzleFile(puzzle, "input.txt")), {
      recursive: true,
    });
    writeFileSync(puzzleFile(puzzle, "input.txt"), "ab\ncd\n");
    writeFileSync(puzzleFile(puzzle, "answers.txt"), "2\n99\n");

    expect(await solveDay(puzzle)).toBe(false);
    expect(output.join("\n")).toMatch(/part 1 +2 .* ms +✓/);
    expect(output.join("\n")).toMatch(/part 2 +5 .* ms +✗ expected 99/);

    await solveDay(puzzle, false, true);
    expect(readAnswers(puzzle)).toEqual(["2", "5"]);
    expect(await solveDay(puzzle)).toBe(true);
  });

  test("asks to create the day first", async () => {
    await expect(solveDay({ year: 2019, day: 2 })).rejects.toThrow(
      "pnpm new 2019 2",
    );
  });

  test("--example runs part 2 on example2.txt when there is one", async () => {
    // Arrange
    const day = { year: 2019, day: 3 };
    mkdirSync(path.dirname(puzzleFile(day, "example.txt")), {
      recursive: true,
    });
    writeFileSync(
      dayFile(day),
      "export const part1 = (i) => i; export const part2 = (i) => i;",
    );
    writeFileSync(puzzleFile(day, "example.txt"), "first");
    writeFileSync(puzzleFile(day, "example2.txt"), "second");

    // Act
    await solveDay(day, true);

    // Assert
    expect(output.join("\n")).toMatch(/part 1 +first/);
    expect(output.join("\n")).toMatch(/part 2 +second/);
  });

  test("--example says when the example is still missing", async () => {
    const day = { year: 2019, day: 4 };
    writeFileSync(
      dayFile(day),
      "export const part1 = () => 0; export const part2 = () => 0;",
    );

    expect(await solveDay(day, true)).toBe(true);
    expect(output).toContain("  no example yet");
  });
});
