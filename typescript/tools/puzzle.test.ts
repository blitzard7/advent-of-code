/**
 * Tests for puzzle.ts. Every test passes its own date, so the results don't
 * depend on the day the tests run.
 *
 * @module
 */
import { describe, expect, test } from "vitest";
import { currentEvent, daysIn, isUnlocked, parsePuzzle } from "./puzzle.ts";

const at = (iso: string) => new Date(iso);
const december7 = at("2026-12-07T12:00:00Z");

describe("puzzle", () => {
  test("2015–2024 have 25 days, since 2025 there are 12", () => {
    expect(daysIn(2024)).toBe(25);
    expect(daysIn(2025)).toBe(12);
  });

  test("puzzles unlock at midnight New York time, not UTC", () => {
    const day7 = { year: 2026, day: 7 };
    expect(isUnlocked(day7, at("2026-12-07T04:59:00Z"))).toBe(false); // 23:59 in New York
    expect(isUnlocked(day7, at("2026-12-07T05:00:00Z"))).toBe(true); // 00:00
    expect(
      isUnlocked({ year: 2025, day: 12 }, at("2026-06-01T00:00:00Z")),
    ).toBe(true);
  });

  test("the current event is this year's from December 1st, otherwise last year's", () => {
    expect(currentEvent(december7)).toBe(2026);
    expect(currentEvent(at("2026-11-30T12:00:00Z"))).toBe(2025);
    expect(currentEvent(at("2027-03-01T12:00:00Z"))).toBe(2026);
  });

  test("no arguments means today's puzzle, but only in December", () => {
    expect(parsePuzzle([], december7)).toEqual({ year: 2026, day: 7 });
    expect(() => parsePuzzle([], at("2026-11-20T12:00:00Z"))).toThrow(
      "isn't running",
    );
    expect(() => parsePuzzle([], at("2026-12-13T12:00:00Z"))).toThrow(
      "isn't running",
    );
  });

  test("checks year and day", () => {
    expect(parsePuzzle(["2024", "25"], december7)).toEqual({
      year: 2024,
      day: 25,
    });
    for (const args of [["2024"], ["2024", "5", "6"]]) {
      expect(() => parsePuzzle(args, december7)).toThrow(
        "Pass a year and a day",
      );
    }
    for (const year of ["2014", "2027", "24", "2024.0", "-1"]) {
      expect(() => parsePuzzle([year, "1"], december7)).toThrow("Year must be");
    }
    for (const day of ["0", "13", "1e1", "5x", ""]) {
      expect(() => parsePuzzle(["2025", day], december7)).toThrow(
        "has days 1–12",
      );
    }
  });
});
