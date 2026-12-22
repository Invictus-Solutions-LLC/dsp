// Runs the traced production server locally the way the Docker image does:
// static assets and public/ sit beside it, and content/ is read from the repo.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const standalone = path.join(root, '.next/standalone');

for (const [from, to] of [['.next/static', '.next/static'], ['public', 'public']]) {
    fs.cpSync(path.join(root, from), path.join(standalone, to), { recursive: true });
}
process.env.CONTENT_DIR ??= path.join(root, 'content');
await import(pathToFileURL(path.join(standalone, 'server.js')).href);
