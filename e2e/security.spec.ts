import { expect, test } from '@playwright/test';

const estimate = { name: 'Kai', email: 'kai@example.com', town: 'Kailua', projectType: 'Exterior', message: 'Test' };
// Each check takes its own rate-limit bucket. The app trusts the last hop.
const from = (ip: string) => ({ 'x-forwarded-for': ip });

for (const path of ['/', '/nope']) {
    test(`${path} hydrates with no console errors or blocked scripts`, async ({ page }) => {
        const problems: Array<string> = [];
        page.on('pageerror', (error) => problems.push(error.message));
        page.on('console', (message) => {
            // A 404 page logs its own status; everything else is a fault.
            if (['error', 'warning'].includes(message.type()) && !/status of 404/.test(message.text())) problems.push(message.text());
        });
        await page.goto(path, { waitUntil: 'networkidle' });
        expect(problems).toEqual([]);
    });
}

test('sends the security headers and hides the framework', async ({ request }) => {
    const headers = (await request.get('/')).headers();
    for (const name of ['content-security-policy', 'x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy']) {
        expect(headers[name], name).toBeTruthy();
    }
    expect(headers['x-powered-by']).toBeUndefined();
    expect(headers['content-security-policy']).not.toMatch(/script-src[^;]*unsafe/);
});

test('API rejects wrong methods, bad input and oversized bodies', async ({ request }) => {
    const wrong = await request.put('/api/contact');
    expect(wrong.status()).toBe(405);
    expect(wrong.headers().allow).toBe('POST');
    const post = (data: unknown) => request.post('/api/contact', { data, headers: from('198.51.100.1') });
    expect((await post({})).status()).toBe(400);
    expect((await post({ ...estimate, name: ['a'] })).status()).toBe(400);
    expect((await post({ ...estimate, message: 'x'.repeat(40_000) })).status()).toBe(413);
    const failed = await post(estimate);
    expect(failed.status()).toBe(500);
    expect(await failed.text()).not.toMatch(/RESEND|\/workspaces|at \w+ \(/);
});

test('forged proxy hops do not mint fresh rate-limit buckets', async ({ request }) => {
    const codes: Array<number> = [];
    for (let i = 0; i < 6; i++) {
        codes.push((await request.post('/api/contact', { data: {}, headers: from(`9.9.9.${i}, 203.0.113.77`) })).status());
    }
    expect(codes.at(-1)).toBe(429);
});

test('search and policy files are served, read-only and absolute', async ({ request }) => {
    for (const [path, text] of [['/robots.txt', /Sitemap: https:\/\//], ['/sitemap.xml', /<loc>https:\/\//],
        ['/.well-known/security.txt', /Expires: /], ['/site.webmanifest', /icon-192/]] as const) {
        const response = await request.get(path);
        expect(response.status(), path).toBe(200);
        expect(await response.text()).toMatch(text);
        expect((await request.post(path)).status(), `POST ${path}`).toBe(405);
    }
});

test('head metadata is complete and every asset it names exists', async ({ page, request }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Dream Scene Painting/);
    const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(schema['@type']).toBe('HousePainter');
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    const icons = await page.locator('link[rel*=icon]').evaluateAll((all) => all.map((l) => l.getAttribute('href')!));
    for (const path of [new URL(image!).pathname, ...icons, '/icon-192.png', '/icon-512.png']) {
        expect((await request.get(path)).status(), path).toBe(200);
    }
});

test('unknown pages return a real 404', async ({ request }) => {
    const response = await request.get('/nope');
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('We painted over this page');
});
