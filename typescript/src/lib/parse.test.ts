// Every @example in parse.ts is checked here, so the docs can't drift
// away from what the code actually does.
import { describe, expect, test } from "vitest";
import { blocks, chars, ints, lines, uints } from "./parse.ts";

describe("parse", () => {
  test("lines", () => {
    expect(lines("#..#\n.##.")).toEqual(["#..#", ".##."]);
  });

  test("blocks, also when the blank line contains spaces", () => {
    expect(blocks("12\n7\n\n30")).toEqual(["12\n7", "30"]);
    expect(blocks("12\n7\n  \n30")).toEqual(["12\n7", "30"]);
    expect(blocks("a\nb\n\nc").map(lines)).toEqual([["a", "b"], ["c"]]);
  });

  test("ints keeps minus signs, uints doesn't", () => {
    expect(ints("pos=0,4 vel=3,-3")).toEqual([0, 4, 3, -3]);
    expect(ints("Move A: X+12, Y+7")).toEqual([12, 7]);
    expect(ints("3-5")).toEqual([3, -5]); // the documented pitfall
    expect(uints("3-5,10-12")).toEqual([3, 5, 10, 12]);
    expect(ints("no numbers")).toEqual([]);
  });

  test("chars keeps multi-unit characters whole", () => {
    expect(chars("ab\ncd")).toEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
    expect(chars("🎄x")).toEqual([["🎄", "x"]]);
  });
});
