// Builds the static draft preview for GitHub Pages into out/.
//
// The site renders on a server, which Pages does not have. Rather than keep a
// second, static version of the page, this builds the real one, starts it,
// and saves what it serves. The preview therefore cannot drift from the site.
//
//   PREVIEW_BASE_PATH  subfolder it is served from    (default /dsp)
//   PREVIEW_ORIGIN     scheme and host, for share links
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, 'out');
const content = path.join(root, '.next/preview-content');
const basePath = process.env.PREVIEW_BASE_PATH ?? '/dsp';
const origin = (process.env.PREVIEW_ORIGIN ?? 'https://invictus-solutions-llc.github.io').toLowerCase();
const port = process.env.PREVIEW_BUILD_PORT ?? '3410';
const local = `http://127.0.0.1:${port}`;

if (!/^\/[\w.-]+$/.test(basePath)) {
    throw new Error(`PREVIEW_BASE_PATH must look like /name, got "${basePath}".`);
}

const env = { ...process.env, PREVIEW_BASE_PATH: basePath, NEXT_TELEMETRY_DISABLED: '1' };
const build = spawnSync('yarn', ['build'], { cwd: root, env, stdio: 'inherit' });
if (build.status !== 0) {
    process.exit(build.status ?? 1);
}

// Only the committed examples: this output is public.
fs.rmSync(content, { recursive: true, force: true });
fs.mkdirSync(content, { recursive: true });
for (const name of fs.readdirSync(path.join(root, 'content')).filter((file) => { return file.endsWith('.example.json'); })) {
    fs.copyFileSync(path.join(root, 'content', name), path.join(content, name.replace('.example', '')));
}
const siteFile = path.join(content, 'site.json');
const site = JSON.parse(fs.readFileSync(siteFile, 'utf-8'));
fs.writeFileSync(siteFile, JSON.stringify({ ...site, url: `${origin}${basePath}` }));

const server = spawn(process.execPath, [path.join(root, '.next/standalone/server.js')], {
    env: { ...env, NODE_ENV: 'production', CONTENT_DIR: content, PORT: port, HOSTNAME: '127.0.0.1' },
    stdio: 'inherit',
});

async function save(url, file, status = 200) {
    const response = await fetch(`${local}${basePath}${url}`);
    if (response.status !== status) {
        throw new Error(`${url} returned ${response.status}, expected ${status}.`);
    }
    const target = path.join(out, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, await response.text());
}

async function untilReady() {
    for (let attempt = 0; attempt < 60; attempt += 1) {
        if (server.exitCode !== null) {
            throw new Error('The server stopped before it was ready.');
        }
        try {
            await fetch(`${local}${basePath}/api/health`);
            return;
        }
        catch {
            await new Promise((resolve) => { setTimeout(resolve, 250); });
        }
    }
    throw new Error('The server did not start.');
}

try {
    await untilReady();
    fs.rmSync(out, { recursive: true, force: true });
    fs.cpSync(path.join(root, 'public'), out, { recursive: true });
    fs.cpSync(path.join(root, '.next/static'), path.join(out, '_next/static'), { recursive: true });

    const buildId = fs.readFileSync(path.join(root, '.next/BUILD_ID'), 'utf-8').trim();
    await save('', 'index.html');
    await save('/not-a-page', '404.html', 404);
    // Next asks for this when Back returns to the page without a section.
    await save(`/_next/data/${buildId}/index.json`, `_next/data/${buildId}/index.json`);
    // Stops Pages from running Jekyll, which drops folders starting with "_".
    fs.writeFileSync(path.join(out, '.nojekyll'), '');
}
finally {
    server.kill();
}

console.log(`Preview saved to out/ for ${origin}${basePath}/`);
