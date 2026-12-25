import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  test: {
    environment: "jsdom",

    globals: false,

    setupFiles: ["./tests/setup.ts"],

    include: [
      "tests/**/*.test.ts",
      "tests/**/*.test.tsx",
    ],

    coverage: {
      provider: "v8",

      reporter: ["text", "html", "lcov"],

      include: [
        "src/components/notifications/**/*.tsx",
        "src/routes/AdminRoute.tsx",
      ],
    },
  },
});