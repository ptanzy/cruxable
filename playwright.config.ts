import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:5175';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,

  use: {
    baseURL,
    trace: 'retain-on-failure'
  },

  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome']
      }
    },
    {
      name: 'tablet',
      use: {
        ...devices['iPad (gen 7)'],
        defaultBrowserType: 'chromium',
        browserName: 'chromium'
      }
    }
  ],

  webServer: [{
    command: 'npm run preview -w @cruxable/elementary -- --host 127.0.0.1 --port 5175',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30000,
    stdout: 'pipe',
    stderr: 'pipe'
  }, {
    command: 'node node_modules/vite/bin/vite.js --config tests/harness/vite.config.ts',
    url: 'http://127.0.0.1:5176/tests/harness/',
    reuseExistingServer: false, timeout: 30000, stdout: 'pipe', stderr: 'pipe'
  }]
});