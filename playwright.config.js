import { defineConfig, devices } from '@playwright/test';

// Tests run against the production build (npm run build && npm run preview), the same files GitHub Pages serves.
const chromeArgs = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/',
    trace: 'retain-on-failure',
    launchOptions: {
      args: chromeArgs,
      ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // The preview binds to 127.0.0.1 explicitly: on GitHub runners "localhost" can resolve to IPv6 (::1)
  // only, and Playwright never saw the server answer on 127.0.0.1 (CI timed out after 60 s).
  webServer: {
    command: 'npm run preview',
    stdout: 'pipe',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
