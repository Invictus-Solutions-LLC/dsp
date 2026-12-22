// Pre-launch gate: fails while content/*.json still holds details that were
// made up to fill the design. Run with `make content-check`.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.env.CONTENT_DIR ?? path.join(process.cwd(), 'content');
const read = (name) => { return JSON.parse(fs.readFileSync(path.join(dir, name), 'utf-8')); };

const problems = [];
const site = read('site.json');
const contact = read('contact.json');

if (/\.example\b|example\.(com|org|net)/.test(site.url)) problems.push('site.json: "url" is not the real domain');
if (site.license === '' || /^C-0+$/.test(site.license)) problems.push('site.json: "license" needs the real Hawaiʻi contractor license number');
if (site.logo === '') problems.push('site.json: "logo" is empty, so the placeholder mark is showing');
if (contact.phone === '' || /555-?01\d\d/.test(contact.phone)) problems.push('contact.json: "phone" is not a real number');
if (/\.example\b|example\.(com|org|net)/.test(contact.email) || contact.email === '') problems.push('contact.json: "email" is not a real address');

for (const [file, image] of [['site.json', site.logo], ['site.json', site.logoDark], ['site.json', site.image],
    ...read('projects.json').projects.map((project) => { return ['projects.json', project.image]; })]) {
    if (image && !fs.existsSync(path.join(process.cwd(), 'public', image))) problems.push(`${file}: ${image} is not in public/`);
}

if (problems.length > 0) {
    console.error(`Not ready to launch:\n${problems.map((problem) => { return `  - ${problem}`; }).join('\n')}`);
    process.exit(1);
}
console.log('Content is ready to launch.');
