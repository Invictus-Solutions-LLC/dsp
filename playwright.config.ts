import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
    testDir: './e2e',
    // The GitHub Pages preview has its own config and build.
    testIgnore: 'preview/**',
    fullyParallel: true,
    workers: 2,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : [['list']],
    timeout: 30_000,
    use: { baseURL: BASE_URL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        // Every iPhone browser is WebKit. The API and header checks do not depend
        // on the browser, and share rate limits, so they run once, in Chromium.
        { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: /(layout|interactions|intro)\.spec\.ts/ },
    ],
    webServer: {
        // The production build run the way the container runs it: CSP, tracing
        // and error pages all behave differently under `next dev`.
        command: 'node scripts/seed-e2e-content.mjs && yarn build && yarn serve:standalone',
        url: `${BASE_URL}/api/health`,
        reuseExistingServer: false,
        timeout: 240_000,
        env: {
            PORT: String(PORT),
            CONTENT_DIR: path.join(__dirname, 'e2e/.content'),
            HOSTNAME: '127.0.0.1',
            // Cleared, not assumed absent: a developer's real key in .env must
            // never let this suite send mail.
            RESEND_API_KEY: '',
            TRUST_PROXY: 'true',
            NEXT_TELEMETRY_DISABLED: '1',
        },
    },
});
