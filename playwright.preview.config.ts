import { defineConfig, devices } from '@playwright/test';

// Tests the static files in out/, served the way GitHub Pages serves them.
// Build them first with `yarn build:preview`.
const PORT = 3401;

export default defineConfig({
    testDir: './e2e/preview',
    fullyParallel: true,
    workers: 2,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['github'], ['list']] : [['list']],
    use: { baseURL: `http://127.0.0.1:${PORT}/dsp/`, screenshot: 'only-on-failure' },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    ],
    webServer: {
        command: 'node scripts/serve-preview.mjs',
        url: `http://127.0.0.1:${PORT}/dsp/`,
        env: { PORT: String(PORT), PREVIEW_BASE_PATH: '/dsp' },
    },
});
