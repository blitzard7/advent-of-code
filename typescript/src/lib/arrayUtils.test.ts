import { describe, expect, test } from "vitest";
import { countOccurrences } from "./arrayUtils.ts";

describe("arrayUtils", () => {
  describe("countOccurrences", () => {
    type Case<T> = { values: T[]; expected: Map<T, number> };

    test.for<Case<number | string>>([
      { values: [], expected: new Map() },
      {
        values: [3, 3, 6, 7, 4, 4, 6, 7, 1, 2, 3, 7, 3, 7, 7, 6, 3],
        expected: new Map([
          [1, 1],
          [2, 1],
          [3, 5],
          [4, 2],
          [6, 3],
          [7, 5],
        ]),
      },
      {
        values: ["a", "b", "a"],
        expected: new Map([
          ["a", 2],
          ["b", 1],
        ]),
      },
    ])("countOccurrences($values) -> $expected", ({ values, expected }) => {
      expect(countOccurrences(values)).toEqual(expected);
    });
  });
});
