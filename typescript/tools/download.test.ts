/**
 * Tests for download.ts. fetch is replaced in every test, so no real request is
 * ever sent.
 *
 * @module
 */
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { downloadInput } from "./download.ts";
import { puzzleFile, ROOT, readPuzzleFile } from "./files.ts";
import { UserError } from "./puzzle.ts";

// Every test uses its own day: a downloaded input would be "cached" for the next one.
describe("downloadInput", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T12:00:00Z"));
    vi.stubEnv("AOC_SESSION", "cookie123");
    vi.stubEnv("AOC_USER_AGENT", "me@example.com");
    fetchMock = vi.fn(async () => new Response("1\n2\n"));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    rmSync(path.join(ROOT, ".env"), { force: true });
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  test("downloads once, with cookie and user agent, never following redirects", async () => {
    const puzzle = { year: 2021, day: 4 };
    expect(await downloadInput(puzzle)).toBe(true);
    expect(readFileSync(puzzleFile(puzzle, "input.txt"), "utf8")).toBe(
      "1\n2\n",
    );

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://adventofcode.com/2021/day/4/input");
    expect(options.headers).toEqual({
      cookie: "session=cookie123",
      "user-agent": "me@example.com",
    });
    expect(options.redirect).toBe("error");
    expect(options.signal).toBeInstanceOf(AbortSignal);

    expect(await downloadInput(puzzle)).toBe(false); // cached
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("reads the settings from .env, but the shell's variables win", async () => {
    vi.stubEnv("AOC_SESSION", undefined);
    writeFileSync(
      path.join(ROOT, ".env"),
      "AOC_SESSION=fromfile\nAOC_USER_AGENT=file@example.com\n",
    );
    await downloadInput({ year: 2021, day: 5 });
    expect(fetchMock.mock.calls[0][1].headers).toEqual({
      cookie: "session=fromfile",
      "user-agent": "me@example.com",
    });
  });

  test.each([
    ["a locked puzzle", { year: 2026, day: 8 }, {}, "isn't unlocked yet"],
    [
      "no session",
      { year: 2021, day: 7 },
      { AOC_SESSION: "" },
      "AOC_SESSION is missing",
    ],
    [
      "no user agent",
      { year: 2021, day: 8 },
      { AOC_USER_AGENT: "" },
      "AOC_USER_AGENT is missing",
    ],
  ])("sends no request for %s", async (_, which, env, message) => {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    await expect(downloadInput(which)).rejects.toThrow(message);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("explains HTTP 400 and keeps no file on errors", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 400 }));
    await expect(downloadInput({ year: 2021, day: 6 })).rejects.toThrow(
      "HTTP 400 (session cookie expired?)",
    );
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(downloadInput({ year: 2021, day: 6 })).rejects.toThrow(
      UserError,
    );
    expect(readPuzzleFile({ year: 2021, day: 6 }, "input.txt")).toBeUndefined();
  });
});
