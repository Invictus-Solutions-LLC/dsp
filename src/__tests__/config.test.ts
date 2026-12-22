/** @jest-environment node */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { contentSecurityPolicy } from '@config/csp';
import { THEME_SCRIPT } from '@config/themeScript';

const nextConfig = require('../../next.config.js');
const template = fs.readFileSync(path.join(process.cwd(), 'nginx/templates/dsp.conf.template'), 'utf-8');

it('the CSP allows exactly the inline theme script', () => {
    const hash = crypto.createHash('sha256').update(THEME_SCRIPT).digest('base64');
    expect(contentSecurityPolicy).toContain(`script-src 'self' 'sha256-${hash}'`);
    expect(contentSecurityPolicy).not.toMatch(/script-src[^;]*unsafe-inline/);
});

// nginx's add_header appends, and a browser enforces the intersection of two
// CSPs, so any header sent by both layers is a bug.
it('nginx adds only HSTS on top of the app headers', async () => {
    const added = [...template.matchAll(/^\s*add_header\s+([A-Za-z-]+)/gm)].map(([, name]) => name);
    expect(added).toEqual(['Strict-Transport-Security']);
    const sent = (await nextConfig.headers())[0].headers.map(({ key }: { key: string }) => key);
    expect(sent).toEqual(expect.arrayContaining(['X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']));
    expect(sent).not.toContain('Strict-Transport-Security');
});
