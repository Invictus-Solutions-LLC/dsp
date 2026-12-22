import { expect, test } from '@playwright/test';

test('paints the screen, lifts away, and plays once per visit', async ({ page }) => {
    await page.goto('/');
    const intro = page.locator('#intro');
    await expect(intro).toBeVisible();
    await expect(intro).toContainText('Dream Scene Painting');
    await expect(intro).toBeHidden({ timeout: 6_000 });

    await page.reload();
    await expect(intro).toBeHidden({ timeout: 100 });
});

for (const [name, act] of [
    ['a key press', (page) => page.keyboard.press('Space')],
    ['a click', (page) => page.mouse.click(200, 200)],
] as Array<[string, (page: import('@playwright/test').Page) => Promise<void>]>) {
    test(`ends early on ${name}`, async ({ page }) => {
        await page.goto('/', { waitUntil: 'networkidle' });
        await act(page);
        await expect(page.locator('#intro')).toBeHidden({ timeout: 1_200 });
    });
}

test('stays out of the way for reduced motion and section links', async ({ page, browser, baseURL }) => {
    await page.goto('/#contact');
    await expect(page.locator('#intro')).toBeHidden({ timeout: 100 });

    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const still = await context.newPage();
    await still.goto(baseURL!);
    await expect(still.locator('#intro')).toBeHidden({ timeout: 100 });
    await context.close();
});
