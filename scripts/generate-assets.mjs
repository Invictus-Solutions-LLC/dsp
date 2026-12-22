// Renders the share card in public/ from the live site, so it stays in step with
// the design. Start the app first, then: yarn assets [origin]
import fs from 'node:fs';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const origin = args.find((arg) => { return arg.startsWith('http'); }) ?? 'http://127.0.0.1:3000';
// Off by default so regenerating the card never overwrites the real icons.
const icons = args.includes('--placeholder-icons')
    ? [[32, 'favicon-32x32.png'], [180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png']]
    : [];

// Placeholder mark, drawn only with --placeholder-icons.
const icon = (size) => {
    return `<body style="margin:0"><svg width="${size}" height="${size}" viewBox="0 0 64 64" style="display:block">
        <rect width="64" height="64" rx="12" fill="#1b5fae"/>
        <text x="32" y="43" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="30" fill="#ffffff">DS</text>
    </svg>`;
};

// An .ico may simply wrap a PNG: 6-byte header, one 16-byte entry, the image.
function toIco(png, size) {
    const header = Buffer.alloc(22);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(1, 4);
    header.writeUInt8(size, 6);
    header.writeUInt8(size, 7);
    header.writeUInt16LE(1, 10);
    header.writeUInt16LE(32, 12);
    header.writeUInt32LE(png.length, 14);
    header.writeUInt32LE(22, 18);
    return Buffer.concat([header, png]);
}

const browser = await chromium.launch();
try {
    for (const [size, file] of icons) {
        const page = await browser.newPage({ viewport: { width: size, height: size } });
        await page.setContent(icon(size));
        const png = await page.screenshot({ path: `public/${file}`, omitBackground: true });
        if (size === 32) {
            fs.writeFileSync('public/favicon.ico', toIco(png, size));
        }
        await page.close();
    }

    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto(origin, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
        const house = document.querySelector('svg.scene').cloneNode(true);
        const title = document.querySelector('meta[property="og:site_name"]').content;
        const headline = document.querySelector('h1').textContent;
        const card = document.createElement('div');
        card.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;grid-template-columns:1fr 640px;background:rgb(18 58 107);color:rgb(241 246 252)';
        const text = document.createElement('div');
        text.style.cssText = 'padding:56px 40px 56px 56px;display:flex;flex-direction:column;justify-content:space-between';
        const heading = document.createElement('div');
        heading.className = 'font-display';
        heading.style.cssText = 'font-size:58px;line-height:1.04;font-weight:800;letter-spacing:-0.02em';
        heading.textContent = headline;
        const name = document.createElement('div');
        name.className = 'font-display';
        name.style.cssText = 'font-size:30px;font-weight:700;color:rgb(169 205 242)';
        name.textContent = title;
        text.append(heading, name);
        house.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        house.style.cssText = 'width:640px;height:630px';
        card.append(text, house);
        document.querySelector('main').parentElement.append(card);
    });
    await page.screenshot({ path: 'public/og.png' });
}
finally {
    await browser.close();
}
