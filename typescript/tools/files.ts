/**
 * Where a puzzle's files live and how they're read and written: solutions in
 * typescript/src/, puzzle data in inputs/, new days from templates/.
 *
 * @module
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Puzzle } from "./puzzle.ts";

// Tests point AOC_ROOT at a temporary folder (see vitest.setup.ts).
export const ROOT =
  process.env.AOC_ROOT ?? path.resolve(import.meta.dirname, "../..");
const TEMPLATES = path.resolve(import.meta.dirname, "../templates");

export const pad = (day: number) => String(day).padStart(2, "0");

export const dayFile = ({ year, day }: Puzzle) =>
  path.join(ROOT, "typescript", "src", String(year), `day${pad(day)}.ts`);

export const puzzleFile = ({ year, day }: Puzzle, name: string) =>
  path.join(ROOT, "inputs", String(year), pad(day), name);

// Undefined if the file is missing. Trailing newlines are dropped, so
// `input.split("\n")` never ends with an empty line.
export function readPuzzleFile(puzzle: Puzzle, name: string) {
  const file = puzzleFile(puzzle, name);
  if (!existsSync(file)) return undefined;
  return readFileSync(file, "utf8")
    .replaceAll("\r\n", "\n")
    .replace(/\n+$/, "");
}

// Line 1 = part 1, line 2 = part 2. An empty line means not solved yet.
export function readAnswers(puzzle: Puzzle): (string | undefined)[] {
  const lines = readPuzzleFile(puzzle, "answers.txt")?.split("\n") ?? [];
  return lines.map((line) => line || undefined);
}

export function writeAnswers(puzzle: Puzzle, answers: string[]) {
  writeFileSync(puzzleFile(puzzle, "answers.txt"), `${answers.join("\n")}\n`);
}

// "wx" fails if anything exists at the path, even a symlink, so nothing gets
// overwritten. Returns whether the file was written.
export function createFile(file: string, content: string) {
  mkdirSync(path.dirname(file), { recursive: true });
  try {
    writeFileSync(file, content, { flag: "wx" });
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw error;
  }
}

export function fromTemplate(name: string, { year, day }: Puzzle) {
  return readFileSync(path.join(TEMPLATES, name), "utf8")
    .replaceAll("__year__", String(year))
    .replaceAll("__day__", String(day))
    .replaceAll("__dd__", pad(day));
}
