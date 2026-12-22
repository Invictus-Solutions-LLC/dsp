import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { fillEstimate, SECTIONS, VIEWPORTS } from '../helpers';

test('loads everything from the subfolder with no errors', async ({ page }) => {
    const problems: Array<string> = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => { if (['error', 'warning'].includes(message.type())) problems.push(message.text()); });
    page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
        if (!new URL(response.url()).pathname.startsWith('/dsp/')) problems.push(`outside /dsp: ${response.url()}`);
    });
    await page.goto('./', { waitUntil: 'networkidle' });
    expect(problems).toEqual([]);

    for (const href of await page.locator('link[rel*=icon]').evaluateAll((all) => all.map((l) => (l as HTMLLinkElement).href))) {
        expect((await page.request.get(href)).status(), href).toBe(200);
    }
});

test('is marked as a draft, for people and for search engines', async ({ page }) => {
    await page.goto('./#services');
    await expect(page.getByText('Draft preview.')).toBeAttached();
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/[a-z.-]+\/dsp\/og\.png$/);
});

test('plays the intro once', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('#intro')).toBeVisible();
    await expect(page.locator('#intro')).toBeHidden({ timeout: 8_000 });
    await page.reload();
    await expect(page.locator('#intro')).toBeHidden({ timeout: 100 });
});

test('picker, glide, Back and theme all work without a server', async ({ page }) => {
    await page.addInitScript(() => { window.sessionStorage.setItem('intro', '1'); });
    await page.goto('./');
    await page.evaluate(() => { (window as unknown as { sameDocument: boolean }).sameDocument = true; });

    await page.getByRole('radio', { name: 'Plumeria' }).check();
    await expect(page.getByTestId('house-body')).toHaveAttribute('fill', '#F2D27A');
    await page.locator('header').getByRole('radio', { name: 'Dark' }).check();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.locator('header').getByRole('link', { name: 'FAQ' }).click();
    await expect.poll(async () => Math.abs((await page.locator('#faq').boundingBox())!.y - 80)).toBeLessThanOrEqual(1);
    await expect(page).toHaveURL(/\/dsp\/#faq$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/dsp\/?$/);
    await expect(page.locator('h1')).toBeInViewport();
    expect(await page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument), 'no reload').toBe(true);
});

test('the form checks its fields but sends nothing', async ({ page }) => {
    const posts: Array<string> = [];
    page.on('request', (request) => { if (request.method() !== 'GET') posts.push(request.url()); });
    await page.goto('./#contact');
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.locator('form [role="alert"]')).toHaveCount(5);
    await fillEstimate(page);
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.getByText('This is a draft preview, so nothing was sent.')).toBeVisible();
    expect(posts).toEqual([]);
});

test('a wrong link shows the styled 404 page, which leads home', async ({ page }) => {
    const response = await page.goto('./nope/deeper');
    expect(response!.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'We painted over this page' })).toBeVisible();
    await page.getByRole('link', { name: /homepage/ }).click();
    await expect(page).toHaveURL(/\/dsp\/$/);
    await expect(page.locator('h1')).toHaveText(/House painting/);
});

for (const scheme of ['light', 'dark'] as const) {
    test(`fits every screen and passes axe in the ${scheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto('./');
        for (const { name, width, height } of VIEWPORTS) {
            await page.setViewportSize({ width, height });
            const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
            expect(scroll, name).toBeLessThanOrEqual(client!);
        }
        for (const id of SECTIONS.filter((section) => section !== 'projects')) {
            await expect(page.locator(`#${id}`)).toBeVisible();
        }
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
}
