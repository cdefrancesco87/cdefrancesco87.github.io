import { defineConfig, devices } from '@playwright/test';

// E2e tests run against the built site served like GitHub Pages
// (tools/serve-pages.mjs), never against the dev server.
const PORT = 4300;
const SITE_FOLDER = process.env['E2E_SITE_FOLDER'] ?? 'dist/shell/browser';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://127.0.0.1:${String(PORT)}`, trace: 'on-first-retry' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `node tools/serve-pages.mjs ${SITE_FOLDER} ${String(PORT)}`,
    url: `http://127.0.0.1:${String(PORT)}`,
    reuseExistingServer: !process.env['CI'],
  },
});
