/**
 * Which puzzle is meant: the Puzzle type, the Advent of Code calendar and the
 * year and day from the command line.
 *
 * @module
 */
// Expected problems (wrong argument, locked puzzle): cli.ts prints only the message.
export class UserError extends Error {}

export interface Puzzle {
  year: number;
  day: number;
}

export const daysIn = (year: number) => (year >= 2025 ? 12 : 25);

// Puzzles unlock at midnight in New York. A Date has no time zone, formatting it
// for New York is the built-in way to get the calendar date there.
function newYorkDate(now: Date) {
  const date = now.toLocaleDateString("en-US", {
    timeZone: "America/New_York",
  });
  const [month, day, year] = date.split("/").map(Number); // "12/7/2026"
  return { year, month, day };
}

// This year's event from December 1st on, otherwise last year's.
export function currentEvent(now = new Date()) {
  const today = newYorkDate(now);
  return today.month === 12 ? today.year : today.year - 1;
}

export function isUnlocked({ year, day }: Puzzle, now = new Date()) {
  const today = newYorkDate(now);
  if (today.year !== year) return today.year > year;
  return today.month === 12 && today.day >= day;
}

export function parseYear(arg: string, now = new Date()) {
  const year = Number(arg);
  const thisYear = newYorkDate(now).year;
  if (!/^\d+$/.test(arg) || year < 2015 || year > thisYear) {
    throw new UserError(
      `Year must be between 2015 and ${thisYear}, got "${arg}".`,
    );
  }
  return year;
}

export function parsePuzzle(args: string[], now = new Date()): Puzzle {
  if (args.length === 0) {
    const today = newYorkDate(now);
    if (today.month !== 12 || today.day > daysIn(today.year)) {
      throw new UserError(
        "Advent of Code isn't running right now. Pass a year and day.",
      );
    }
    return { year: today.year, day: today.day };
  }

  const [yearArg, dayArg, ...rest] = args;
  if (dayArg === undefined || rest.length > 0) {
    throw new UserError("Pass a year and a day, e.g. 2024 5.");
  }
  const year = parseYear(yearArg, now);
  const day = Number(dayArg);
  if (!/^\d+$/.test(dayArg) || day < 1 || day > daysIn(year)) {
    throw new UserError(`${year} has days 1–${daysIn(year)}, got "${dayArg}".`);
  }
  return { year, day };
}
