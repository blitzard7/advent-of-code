import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Runs before every test file: each one gets its own empty repo root, so the tests
// never touch the real files.
process.env.AOC_ROOT = mkdtempSync(path.join(tmpdir(), "aoc-test-"));
