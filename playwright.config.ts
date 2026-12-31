import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: 'tests/system',
  use: {
    baseURL,
  },
  projects: [
    {
      name: 'webkit-iphone-12-pro',
      use: { ...devices['iPhone 12 Pro'] },
    },
  ],
  webServer: {
    command: 'pnpm build && pnpm preview',
    url: baseURL,
    reuseExistingServer: false,
  },
});
