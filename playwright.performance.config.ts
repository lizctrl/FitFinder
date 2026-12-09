import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './performance',
  repeatEach: 3,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  outputDir: 'performance-results/artifacts',
  reporter: [['list'], ['json', { outputFile: 'performance-results/results.json' }]],
  use: { baseURL: 'http://127.0.0.1:5193', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop-lab', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-lab', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 5193 --strictPort',
    url: 'http://127.0.0.1:5193',
    reuseExistingServer: false,
  },
});
