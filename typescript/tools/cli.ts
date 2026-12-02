/**
 * The commands behind `pnpm new`, `pnpm input` and `pnpm solve`. This file reads
 * the arguments and prints the results. The work happens in puzzle.ts, files.ts and
 * download.ts.
 *
 * @module
 */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { downloadInput } from "./download.ts";
import {
  createFile,
  dayFile,
  fromTemplate,
  pad,
  puzzleFile,
  ROOT,
  readAnswers,
  readPuzzleFile,
  writeAnswers,
} from "./files.ts";
import {
  currentEvent,
  daysIn,
  type Puzzle,
  parsePuzzle,
  parseYear,
  UserError,
} from "./puzzle.ts";

const USAGE = `
  pnpm new   [year day]      day file, empty example.txt, your input
  pnpm input [year day]      only download your input
                             without year and day: today's puzzle

  pnpm solve [year [day]]    run on your input and check answers.txt
                             without year: every day of the current event
             --example       use the example instead
             --save          store the answers in answers.txt (one day only)
`;

const show = (file: string) => path.relative(ROOT, file);

async function newDay(puzzle: Puzzle) {
  const files: [string, string][] = [
    [dayFile(puzzle), fromTemplate("day.ts", puzzle)],
    [puzzleFile(puzzle, "example.txt"), ""],
  ];
  for (const [file, content] of files) {
    console.log(
      createFile(file, content)
        ? `✓ created  ${show(file)}`
        : `• exists   ${show(file)}`,
    );
  }

  // Only a warning: the day files are useful before the puzzle unlocks too.
  try {
    await input(puzzle);
  } catch (error) {
    if (!(error instanceof UserError)) throw error;
    console.log(`! no input yet: ${error.message}`);
  }
  console.log(`\nhttps://adventofcode.com/${puzzle.year}/day/${puzzle.day}`);
}

async function input(puzzle: Puzzle) {
  const fetched = await downloadInput(puzzle);
  const file = show(puzzleFile(puzzle, "input.txt"));
  console.log(fetched ? `✓ fetched  ${file}` : `• cached   ${file}`);
}

export async function solveDay(puzzle: Puzzle, example = false, save = false) {
  if (!existsSync(dayFile(puzzle))) {
    throw new UserError(
      `No solution for ${puzzle.year} day ${puzzle.day} yet: pnpm new ${puzzle.year} ${puzzle.day}`,
    );
  }
  console.log(
    `\n${puzzle.year} · day ${pad(puzzle.day)}${example ? " (example)" : ""}`,
  );

  const input = readPuzzleFile(puzzle, example ? "example.txt" : "input.txt");
  if (!input) {
    console.log(example ? "  no example yet" : "  no input yet");
    return true;
  }
  // Part 2 sometimes comes with its own example.
  const inputs = [
    input,
    (example && readPuzzleFile(puzzle, "example2.txt")) || input,
  ];

  const solution = await import(pathToFileURL(dayFile(puzzle)).href);
  // answers.txt holds the answers for the real input, so the example gets no ✓/✗.
  const expected = example ? [] : readAnswers(puzzle);
  const answers: string[] = [];
  let correct = true;

  for (const part of [1, 2]) {
    const start = performance.now();
    const answer = String(await solution[`part${part}`](inputs[part - 1]));
    const ms = (performance.now() - start).toFixed(2);
    answers.push(answer);

    const want = expected[part - 1];
    let verdict = "";
    if (want !== undefined) {
      verdict = answer === want ? "✓" : `✗ expected ${want}`;
      correct &&= answer === want;
    }
    console.log(
      `  part ${part}  ${answer.padEnd(20)} ${ms.padStart(8)} ms  ${verdict}`,
    );
  }

  if (save) writeAnswers(puzzle, answers);
  return correct;
}

function solvedDays(year: number): Puzzle[] {
  const dir = path.dirname(dayFile({ year, day: 1 }));
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .map((name) => Number(/^day(\d\d)\.ts$/.exec(name)?.[1]))
    .filter((day) => day >= 1 && day <= daysIn(year))
    .sort((a, b) => a - b)
    .map((day) => ({ year, day }));
}

async function solve(args: string[], example: boolean, save: boolean) {
  if (example && save)
    throw new UserError("--save only stores answers for your real input.");
  // Only the day that was just checked, so a broken day can't overwrite good answers.
  if (save && args.length !== 2) {
    throw new UserError(
      "--save needs a year and day, e.g. pnpm solve 2026 1 --save.",
    );
  }
  let puzzles: Puzzle[];
  if (args.length === 0) puzzles = solvedDays(currentEvent());
  else if (args.length === 1) puzzles = solvedDays(parseYear(args[0]));
  else puzzles = [parsePuzzle(args)];
  if (puzzles.length === 0) console.log("No solutions for that year yet.");

  let correct = true;
  for (const puzzle of puzzles) {
    correct = (await solveDay(puzzle, example, save)) && correct;
  }
  return correct;
}

async function main() {
  const { positionals, values } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== "--"), // pnpm passes "--" through
    allowPositionals: true,
    options: {
      example: { type: "boolean", default: false },
      save: { type: "boolean", default: false },
      help: { type: "boolean", default: false },
    },
  });
  const [command, ...args] = positionals;

  if (command === "new" && !values.help) return newDay(parsePuzzle(args));
  if (command === "input" && !values.help) return input(parsePuzzle(args));
  if (command === "solve" && !values.help) {
    if (!(await solve(args, values.example, values.save))) process.exitCode = 1;
    return;
  }
  console.log(USAGE);
}

// Only when run as a program, not when a test imports solveDay.
if (process.argv[1] === import.meta.filename) {
  main().catch((error) => {
    // Bugs keep their stack trace, wrong input only gets a message.
    const wrongInput =
      error instanceof UserError || error.code?.startsWith("ERR_PARSE_ARGS");
    if (!wrongInput) throw error;
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
  });
}
