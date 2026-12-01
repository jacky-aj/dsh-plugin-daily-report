import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.spec.{js,jsx,mjs}"],
    environment: "node",
    // The integration suites clone throwaway repositories and hit real git. Run
    // together they routinely pass five seconds, which is a machine-speed
    // artifact rather than a hang.
    testTimeout: 20000,
    hookTimeout: 20000,
    // The suite spawns real git processes; running files in parallel made the
    // native commands fail with malloc errors when several cloned repositories
    // were active at once. Serial execution costs a few seconds and is stable.
    fileParallelism: false,
    maxWorkers: 2,
    minWorkers: 1,
    coverage: {
      provider: "v8",
      include: ["src/client/**/*.{js,jsx}", "lib/**/*.js", "index.js"],
      reporter: ["text", "html", "json-summary"],
      thresholds: { lines: 85, statements: 85, functions: 80, branches: 60 },
    },
  },
});
