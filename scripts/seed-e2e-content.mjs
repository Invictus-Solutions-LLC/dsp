// Builds the content the browser tests run against: the committed examples plus
// a few projects, so the optional section and its nav link are covered too.
// Tests never read content/*.json, which the owner is free to edit.
import fs from 'node:fs';
import path from 'node:path';

const from = path.join(process.cwd(), 'content');
const to = path.join(process.cwd(), 'e2e/.content');

fs.rmSync(to, { recursive: true, force: true });
fs.mkdirSync(to, { recursive: true });
for (const name of fs.readdirSync(from).filter((file) => { return file.endsWith('.example.json'); })) {
    fs.copyFileSync(path.join(from, name), path.join(to, name.replace('.example', '')));
}

const file = path.join(to, 'projects.json');
const projects = JSON.parse(fs.readFileSync(file, 'utf-8'));
projects.projects = ['Beach cottage', 'Hillside home', 'Corner shop'].map((name) => {
    return { name, location: 'Kailua', description: 'Prepped, primed and painted.', image: '/og.png', imageAlt: `${name} after painting` };
});
fs.writeFileSync(file, JSON.stringify(projects));
