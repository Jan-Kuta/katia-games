// Jednoduchý lokální server. Použití: node scripts/serve.mjs <složka> <port>
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { readCatalog } from './catalog.mjs';

const root = path.resolve(process.argv[2] ?? 'src');
const port = Number(process.argv[3] ?? 8000);
const isSource = path.basename(root) === 'src';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
};

createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = path.join(root, pathname);
    if (!file.startsWith(root + path.sep)) throw new Error('mimo složku');
    // Při vývoji se katalog skládá za běhu a service worker se nepoužívá.
    if (isSource && pathname === '/sw.js') throw new Error('jen v buildu');
    const body = isSource && pathname === '/catalog.json'
      ? JSON.stringify(await readCatalog(root))
      : await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  } catch (err) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`404: ${err.message}`);
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
