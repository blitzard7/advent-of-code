/**
 * Tests for files.ts. Everything is written into the temporary folder from
 * vitest.setup.ts.
 *
 * @module
 */
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  createFile,
  dayFile,
  fromTemplate,
  puzzleFile,
  ROOT,
  readAnswers,
  readPuzzleFile,
  writeAnswers,
} from "./files.ts";

const puzzle = { year: 2020, day: 3 };
const write = (name: string, content: string) => {
  mkdirSync(path.dirname(puzzleFile(puzzle, name)), { recursive: true });
  writeFileSync(puzzleFile(puzzle, name), content);
};

describe("files", () => {
  test("paths use a two-digit day", () => {
    expect(path.relative(ROOT, puzzleFile(puzzle, "input.txt"))).toBe(
      "inputs/2020/03/input.txt",
    );
    expect(path.relative(ROOT, dayFile(puzzle))).toBe(
      "typescript/src/2020/day03.ts",
    );
  });

  test("puzzle files: \\n line endings, no trailing newline, undefined if missing", () => {
    write("example.txt", "a\r\nb\n\n");
    expect(readPuzzleFile(puzzle, "example.txt")).toBe("a\nb");
    expect(readPuzzleFile(puzzle, "example2.txt")).toBeUndefined();
  });

  test("answers.txt: line 1 is part 1, line 2 part 2, empty means unknown", () => {
    write("answers.txt", "\n42\n");
    expect(readAnswers(puzzle)).toEqual([undefined, "42"]);
    writeAnswers(puzzle, ["7", "8"]);
    expect(readAnswers(puzzle)).toEqual(["7", "8"]);
  });

  test("createFile never overwrites, not even through a symlink", () => {
    const file = path.join(ROOT, "created", "file.txt");
    expect(createFile(file, "first")).toBe(true);
    expect(createFile(file, "second")).toBe(false);
    expect(readFileSync(file, "utf8")).toBe("first");

    const target = path.join(ROOT, "created", "target.txt");
    writeFileSync(target, "keep me");
    symlinkSync(target, path.join(ROOT, "created", "link.txt"));
    expect(createFile(path.join(ROOT, "created", "link.txt"), "evil")).toBe(
      false,
    );
    expect(readFileSync(target, "utf8")).toBe("keep me");
  });

  test("templates get every placeholder filled", () => {
    const code = fromTemplate("day.ts", { year: 2024, day: 5 });
    expect(code).not.toContain("__");
    expect(code).toContain("2024/day/5");
  });
});
