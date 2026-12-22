// Serves out/ the way GitHub Pages does: under a subfolder, 404.html for
// anything missing, no custom headers. For local checks only.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const out = path.join(process.cwd(), 'out');
const basePath = process.env.PREVIEW_BASE_PATH ?? '/dsp';
const port = Number(process.env.PORT ?? 3400);
const TYPES = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};

http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === basePath) {
        res.writeHead(301, { Location: `${basePath}/` }).end();
        return;
    }

    let file = pathname.startsWith(`${basePath}/`) ? path.join(out, pathname.slice(basePath.length)) : '';
    if (file.endsWith('/')) {
        file += 'index.html';
    }
    const found = file.startsWith(out + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile();
    const target = found ? file : path.join(out, '404.html');
    res.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[path.extname(target)] ?? 'application/octet-stream' });
    fs.createReadStream(target).pipe(res);
}).listen(port, '127.0.0.1', () => { console.log(`Preview: http://127.0.0.1:${port}${basePath}/`); });
