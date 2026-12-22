import { expect, test } from '@playwright/test';
import { openSettled, SECTIONS, VIEWPORTS } from './helpers';

for (const { name, width, height } of VIEWPORTS) {
    test(`${name} (${width}px): nothing overflows, overlaps or gets cut off`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openSettled(page);
        await page.evaluate(() => document.fonts.ready);

        for (const id of SECTIONS) {
            await expect(page.locator(`#${id}`)).toBeVisible();
        }

        const issues = await page.evaluate(() => {
            const found: Array<string> = [];
            const doc = document.documentElement;
            if (doc.scrollWidth > doc.clientWidth) found.push(`page scrolls sideways: ${doc.scrollWidth}`);

            const label = (el: Element) => `${el.tagName} ${el.textContent?.trim().slice(0, 30)}`;
            for (const el of document.querySelectorAll('h1,h2,h3,p,a,button,label,input,select,textarea,dd,dt,summary')) {
                const box = el.getBoundingClientRect();
                if (box.width <= 1 || el.closest('.hidden,[hidden]')) continue;
                if (box.left < -1 || box.right > doc.clientWidth + 1) found.push(`outside page: ${label(el)}`);
                if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') found.push(`clipped text: ${label(el)}`);
            }

            const bar = [...document.querySelectorAll('header > div:first-child > *, header nav[aria-label=Sections] > a')]
                .map((el) => ({ el, box: el.getBoundingClientRect() })).filter(({ box }) => box.width > 0);
            for (const a of bar) {
                for (const b of bar) {
                    if (a.el !== b.el && !a.el.contains(b.el) && !b.el.contains(a.el) && a.box.left < b.box.left && a.box.right > b.box.left) {
                        found.push(`header overlap: ${label(a.el)} / ${label(b.el)}`);
                    }
                }
            }
            const header = document.querySelector('header')!.getBoundingClientRect().height;
            if (header > 80) found.push(`header wrapped: ${header}px`);
            return found;
        });
        expect(issues).toEqual([]);
    });
}

test('touch targets are at least 24px, and primary actions 44px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openSettled(page);
    await page.getByRole('button', { name: 'Menu' }).click();
    const small = await page.evaluate(() =>
        [...document.querySelectorAll('.btn-primary, .btn-secondary, .field, summary, .choice')]
            .map((el) => ({ el, box: el.getBoundingClientRect() }))
            .filter(({ el, box }) => box.height > 0 && box.height < (el.matches('.choice') ? 24 : 44))
            .map(({ el }) => el.textContent));
    expect(small).toEqual([]);
});

test('anchored sections land clear of the sticky header', async ({ page }) => {
    await openSettled(page, '/#process');
    const header = await page.locator('header').boundingBox();
    await expect.poll(async () => (await page.locator('#process').boundingBox())!.y).toBeLessThan(200);
    const heading = await page.locator('#process h2').boundingBox();
    expect(heading!.y).toBeGreaterThan(header!.y + header!.height);
});

test('project photos load', async ({ page }) => {
    await openSettled(page);
    const photos = page.locator('#projects img');
    await expect(photos).toHaveCount(3);
    for (const photo of await photos.all()) {
        await photo.scrollIntoViewIfNeeded();
        await expect.poll(() => photo.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
});
