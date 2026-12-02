import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts", "tools/**/*.test.ts"],
    setupFiles: ["vitest.setup.ts"],
    // A filter that matches no test file (e.g. `pnpm test 2026`) isn't an error.
    passWithNoTests: true,
  },
});
