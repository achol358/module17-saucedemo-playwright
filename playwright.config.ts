import { defineConfig, devices } from '@playwright/test';

/** Parse HTTPS_PROXY (which may embed credentials) into Playwright's proxy shape. */
function proxyFromEnv() {
  const raw = process.env.HTTPS_PROXY || process.env.https_proxy;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    return {
      server: `${url.protocol}//${url.host}`,
      username: url.username ? decodeURIComponent(url.username) : undefined,
      password: url.password ? decodeURIComponent(url.password) : undefined,
    };
  } catch {
    return { server: raw };
  }
}

/**
 * Playwright configuration — Module 17 Assignment (saucedemo.com login tests).
 * See https://playwright.dev/docs/test-configuration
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
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['list'], ['html', { open: 'never' }]],
  /* Shared settings for all the projects below. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'https://www.saucedemo.com',

    /* Capture a screenshot only when a test fails. */
    screenshot: 'only-on-failure',

    /* Record trace when retrying the failed test. */
    trace: 'on-first-retry',

    /* Honour an HTTP(S) proxy from the environment when one is set
       (e.g. on a corporate / sandboxed network). Unset on a normal
       home connection, so tests then connect directly. */
    proxy: proxyFromEnv(),

    /* Some corporate/sandbox proxies re-sign TLS with a private CA that
       Chromium does not trust. Only relax certificate checks when such a
       proxy is actually configured; direct connections stay strict. */
    ignoreHTTPSErrors: !!(process.env.HTTPS_PROXY || process.env.https_proxy),
  },

  /* Configure projects for major browsers.
     Chromium only, to keep the assignment run fast and focused. */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
