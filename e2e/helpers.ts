import type { Page } from '@playwright/test';

export const VIEWPORTS = [
    { name: 'small phone', width: 320, height: 640 },
    { name: 'phone', width: 390, height: 844 },
    { name: 'phone landscape', width: 844, height: 390 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'laptop', width: 1024, height: 768 },
    { name: 'wide header', width: 1280, height: 800 },
    { name: 'desktop', width: 1440, height: 900 },
];

export const SECTIONS = ['services', 'climate', 'process', 'projects', 'areas', 'faq', 'contact'];

// Reduced motion shows every scroll-revealed section in its settled state.
export async function openSettled(page: Page, path = '/'): Promise<void> {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
}

export async function fillEstimate(page: Page): Promise<void> {
    await page.getByLabel('Name', { exact: true }).fill('Kai');
    await page.getByLabel('Email').fill('kai@example.com');
    await page.getByLabel('Town or neighborhood').fill('Kailua');
    await page.getByLabel('What needs painting?').selectOption({ index: 1 });
    await page.getByLabel('About the job').fill('Peeling eaves');
}
