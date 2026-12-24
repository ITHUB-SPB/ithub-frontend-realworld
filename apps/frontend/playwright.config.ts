import { defineConfig, devices } from "@playwright/test";
import { baseConfig } from "./e2e/playwright.base";
import { API_BASE } from "./e2e/helpers/config";
const baseURL = process.env.FRONTEND_URL || "http://localhost:3000";
export default defineConfig({
  ...baseConfig,
  fullyParallel: true,
  use: { ...baseConfig.use, baseURL },
  webServer: {
    command: "npm run dev -- --port " + (new URL(baseURL).port || "3000") + " --strictPort",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    env: { VITE_API_BASE_URL: API_BASE },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
