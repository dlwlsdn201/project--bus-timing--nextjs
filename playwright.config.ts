import { defineConfig, devices } from '@playwright/test';

const BASE_URL = 'http://127.0.0.1:3917';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: BASE_URL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm dev --hostname 127.0.0.1 --port 3917',
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
