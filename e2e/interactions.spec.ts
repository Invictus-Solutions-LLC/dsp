import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { fillEstimate, openSettled } from './helpers';

// 80px is scroll-padding-top. Safari only scrolls to whole pixels, hence the 1.
async function expectLanded(page: Page, id: string): Promise<void> {
    await expect.poll(async () => Math.abs((await page.locator(`#${id}`).boundingBox())!.y - 80)).toBeLessThanOrEqual(1);
}

test('repaints the house with the keyboard and hands the colors to the form', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('radio', { name: 'Trade wind' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Plumeria' })).toBeChecked();
    await expect(page.getByTestId('house-body')).toHaveAttribute('fill', '#F2D27A');
    await page.getByRole('link', { name: 'Ask about these colors' }).click();
    await expect(page.getByLabel(/Colors in mind/)).toHaveValue(/^Plumeria: /);
    await expect(page.getByLabel(/Colors in mind/)).toBeInViewport();
});

test('theme choice survives a reload with no flash of the other theme', async ({ page }) => {
    await page.goto('/');
    await page.locator('header').getByRole('radio', { name: 'Dark' }).check();
    await expect(page.locator('html')).toHaveClass(/dark/);
    // Read before any app code: only the inline script can have set it.
    await page.reload({ waitUntil: 'commit' });
    await page.waitForSelector('body', { state: 'attached' });
    expect(await page.evaluate(() => document.documentElement.className)).toMatch(/dark/);
});

test('phone menu opens, navigates and closes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openSettled(page);
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: 'FAQ' }).click();
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page.locator('#faq h2')).toBeInViewport();
});

test('questions open', async ({ page }) => {
    await openSettled(page);
    await page.getByText('Can you paint during the rainy season?').click();
    await expect(page.getByText(/Exterior surfaces have to be dry/)).toBeVisible();
});

test('estimate form confirms success and recovers from failure', async ({ page }) => {
    await openSettled(page);
    await fillEstimate(page);

    // The suite runs with no mail key, so the real endpoint fails first.
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.getByText(/could not send your request/)).toBeVisible();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Kai');

    await page.route('**/api/contact', (route) => route.fulfill({ json: { message: 'ok' } }));
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.getByText(/Request sent/)).toBeVisible();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
});

test('sections reveal as the page scrolls', async ({ page }) => {
    await page.goto('/');
    for (const reveal of await page.locator('.reveal').all()) {
        await reveal.scrollIntoViewIfNeeded();
        await expect(reveal).toHaveClass(/is-revealed/);
    }
});

test('nav links glide to the section, and Back returns', async ({ page }) => {
    // A section link skips the intro, so the header is clickable at once.
    await page.goto('/#top');
    await page.evaluate(() => {
        const seen: Array<number> = [];
        (window as unknown as { seen: Array<number> }).seen = seen;
        window.addEventListener('scroll', () => { seen.push(window.scrollY); });
    });
    await page.locator('header').getByRole('link', { name: 'FAQ' }).click();
    await expect(page.locator('#faq')).toBeFocused();
    await expectLanded(page, 'faq');

    const seen = await page.evaluate(() => (window as unknown as { seen: Array<number> }).seen);
    // A jump scrolls once or twice; a slow CI machine may only draw a few frames.
    expect(seen.length, 'moved gradually').toBeGreaterThan(4);
    expect(seen.every((y, i) => i === 0 || y >= seen[i - 1]!), 'moved one way').toBe(true);

    await expect(page).toHaveURL(/#faq$/);
    await page.goBack();
    await expect(page).toHaveURL(/#top$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
});

test('scrolling during a glide hands control back', async ({ page }) => {
    await page.goto('/#top');
    await page.locator('header').getByRole('link', { name: 'FAQ' }).click();
    await page.waitForTimeout(250);
    await page.mouse.wheel(0, -50);
    await page.waitForTimeout(1500);
    expect((await page.locator('#faq').boundingBox())!.y).toBeGreaterThan(300);
});

test('Back works from a page opened without a section', async ({ page }) => {
    await page.addInitScript(() => { window.sessionStorage.setItem('intro', '1'); });
    await page.goto('/');
    const nav = page.locator('header').getByRole('navigation', { name: 'Sections' });
    await nav.getByRole('link', { name: 'Process' }).click();
    await expectLanded(page, 'process');
    await nav.getByRole('link', { name: 'FAQ' }).click();
    await expectLanded(page, 'faq');

    await page.goBack();
    await expect(page).toHaveURL(/#process$/);
    await expect(page.locator('#process h2')).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toBeInViewport();
    await page.goForward();
    await expect(page).toHaveURL(/#process$/);
    await expect(page.locator('#process h2')).toBeInViewport();
});
