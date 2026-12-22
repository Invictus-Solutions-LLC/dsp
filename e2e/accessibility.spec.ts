import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openSettled } from './helpers';

for (const theme of ['light', 'dark'] as const) {
    for (const width of [390, 1440]) {
        test(`axe finds nothing in the ${theme} theme at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            await page.emulateMedia({ colorScheme: theme });
            await openSettled(page);
            await expect(page.locator('html')).toHaveClass(new RegExp(theme));
            await page.locator('details').evaluateAll((all) => { all.forEach((d) => { (d as HTMLDetailsElement).open = true; }); });
            // Include the error state, which has its own colours.
            await page.getByRole('button', { name: 'Send request' }).click();
            await expect(page.locator('form [role="alert"]')).toHaveCount(5);
            // Buttons and fields ease between colours; measure the settled ones.
            await page.waitForTimeout(400);

            const { violations } = await new AxeBuilder({ page }).analyze();
            expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
        });
    }
}

test('axe finds nothing on the error page or in the open menu', async ({ page }) => {
    await openSettled(page, '/nope');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.setViewportSize({ width: 390, height: 844 });
    await openSettled(page);
    await page.getByRole('button', { name: 'Menu' }).click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('every tab stop is visible and shows focus', async ({ page }) => {
    await openSettled(page);
    const missing: Array<string> = [];
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Tab');
        const stop = await page.evaluate(() => {
            const el = document.activeElement as HTMLElement | null;
            if (!el || el === document.body) return null;
            // Visually hidden radios hand their ring to the label around them.
            const shown = el.matches('input[type=radio]') ? el.closest('.choice')! : el;
            const style = getComputedStyle(shown);
            const box = shown.getBoundingClientRect();
            return {
                name: `${el.tagName} ${el.id || el.textContent?.trim().slice(0, 30) || el.getAttribute('value')}`,
                ok: style.outlineStyle === 'solid' && parseFloat(style.outlineWidth) >= 2 && box.width > 0
                    && box.bottom > 0 && box.top < window.innerHeight,
            };
        });
        if (!stop) break;
        seen.add(stop.name);
        if (!stop.ok) missing.push(stop.name);
    }
    expect(seen.size).toBeGreaterThan(20);
    expect(missing).toEqual([]);
});

test('reduced motion stops every animation', async ({ page }) => {
    await openSettled(page);
    await page.getByRole('radio', { name: 'Plumeria' }).check();
    const animated = await page.evaluate(() =>
        [...document.querySelectorAll('*')].filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).animationName !== 'none').length);
    expect(animated).toBe(0);
});

test('everything is readable without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(baseURL!);
    await expect(page.getByRole('heading', { name: 'What we paint' })).toBeVisible();
    expect(await page.locator('.reveal').first().evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    await context.close();
});

test('prints as dark ink without the form', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });
    expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe('rgb(17, 17, 17)');
    await expect(page.locator('form')).toBeHidden();
    await expect(page.locator('#contact').getByText('(808)')).toBeVisible();
});
