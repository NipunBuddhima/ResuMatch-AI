import {
  defineConfig,
  devices,
} from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: false,

  workers: 1,

  retries: 0,

  timeout: 30_000,

  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],

  use: {
    baseURL: "http://127.0.0.1:5174",

    trace: "retain-on-failure",

    screenshot: "only-on-failure",

    video: "retain-on-failure",

    serviceWorkers: "block",
  },

  projects: [
    {
      name: "chromium",

      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  webServer: [
    {
      command:
        "npm --prefix ../server run test:e2e:server",

      url: "http://127.0.0.1:5051/health/ready",

      reuseExistingServer: false,

      timeout: 180_000,
    },

    {
      command:
        "npm run dev -- --host 127.0.0.1 --port 5174 --strictPort",

      url: "http://127.0.0.1:5174",

      reuseExistingServer: false,

      timeout: 120_000,

      env: {
        VITE_API_URL:
          "http://127.0.0.1:5051/api",
      },
    },
  ],
});