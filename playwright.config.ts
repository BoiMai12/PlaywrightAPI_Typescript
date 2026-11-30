import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv'
import fs from 'fs';


const env = process.env.TEST_ENV || 'staging';
const envFile = `ENV/.env.${env}`;



// Print only in the main process, not in every worker
if (!fs.existsSync(envFile)) {
  throw new Error(`Env file not found: ${envFile}. Check TEST_ENV="${env}"`);
}

const envInfo = {
  Environment: env,
  API_Base_URL: process.env.API_BASE_URL ?? 'not set',
};

dotenv.config({ path: envFile, quiet: true });

// TEST_WORKER_INDEX is set only in workers, so this prints once
if (!process.env.TEST_WORKER_INDEX) {
  console.log(`🌍 Running tests on: ${env.toUpperCase()} (${envFile})`);
  console.log(`🔗 Base URL: ${process.env.API_BASE_URL}`);
}

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
   metadata: envInfo,

  reporter: [['list'], ['html', { open: 'never' }],
   ['allure-playwright', { resultsDir: 'allure-results', environmentInfo: {...envInfo} }]],


  // reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'api',
      testMatch: '**/*.spec.ts',
      use: {
        baseURL: process.env.API_BASE_URL,
      },
    }
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
