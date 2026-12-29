import { defineConfig, devices, type ReporterDescription } from '@playwright/test';

const isCI = Boolean(process.env.CI);
const isBlobShard = process.env.SHARD_BLOB === 'true';

const reporters: ReporterDescription[] = isBlobShard
  ? [['blob']]
  : [['html', { open: 'never' }], ['list'], ['allure-playwright']];

const chromeChannel = isCI ? undefined : 'chrome';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  retries: isCI ? 1 : 0,
  reporter: reporters,
  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        ...(chromeChannel ? { channel: chromeChannel } : {}),
      },
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(chromeChannel ? { channel: chromeChannel } : {}),
        storageState: '.auth/standard.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        storageState: '.auth/standard.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        storageState: '.auth/standard.json',
      },
      dependencies: ['setup'],
    },
  ],
});
