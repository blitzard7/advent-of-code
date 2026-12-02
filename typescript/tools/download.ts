/**
 * Downloads a puzzle's input from adventofcode.com.
 *
 * @module
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { createFile, puzzleFile, ROOT } from "./files.ts";
import { isUnlocked, type Puzzle, UserError } from "./puzzle.ts";

// Follows the r/adventofcode automation guidelines: each input is downloaded once,
// nothing is requested before a puzzle unlocks and the user agent names the maintainer.
// https://www.reddit.com/r/adventofcode/wiki/faqs/automation
export async function downloadInput(puzzle: Puzzle) {
  const file = puzzleFile(puzzle, "input.txt");
  if (existsSync(file)) return false;
  if (!isUnlocked(puzzle)) {
    throw new UserError(
      `${puzzle.year} day ${puzzle.day} isn't unlocked yet (midnight New York time).`,
    );
  }

  try {
    process.loadEnvFile(path.join(ROOT, ".env")); // doesn't override the shell's variables
  } catch {
    // .env is optional, the shell can set the variables too
  }
  const { AOC_SESSION, AOC_USER_AGENT } = process.env;
  if (!AOC_SESSION)
    throw new UserError("AOC_SESSION is missing: see .env.example.");
  if (!AOC_USER_AGENT)
    throw new UserError("AOC_USER_AGENT is missing: see .env.example.");

  const url = `https://adventofcode.com/${puzzle.year}/day/${puzzle.day}/input`;
  const response = await fetch(url, {
    headers: { cookie: `session=${AOC_SESSION}`, "user-agent": AOC_USER_AGENT },
    redirect: "error", // following a redirect would send the cookie to another site
    signal: AbortSignal.timeout(30_000),
  }).catch((error: Error) => {
    throw new UserError(`Download failed: ${error.message}`);
  });
  if (!response.ok) {
    const hint = response.status === 400 ? " (session cookie expired?)" : "";
    throw new UserError(`Download failed: HTTP ${response.status}${hint}`);
  }
  createFile(file, await response.text());
  return true;
}
