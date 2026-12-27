// Zkopíruje src/ do dist/, vytvoří catalog.json a vloží do sw.js seznam souborů s hashi.
import { cp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readCatalog } from './catalog.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

await rm(dist, { recursive: true, force: true });
await cp(src, dist, { recursive: true });

const catalog = await readCatalog(dist);
await writeFile(path.join(dist, 'catalog.json'), JSON.stringify(catalog));

const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((e) => e.isFile() && !e.name.startsWith('.') && e.name !== 'game.json')
  .map((e) => path.relative(dist, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
  .filter((f) => f !== 'sw.js')
  .sort();

async function bundle(list) {
  const entries = [];
  for (const file of list) {
    const hash = createHash('sha256').update(await readFile(path.join(dist, file))).digest('base64');
    entries.push([file, `sha256-${hash}`]);
  }
  const version = createHash('sha256').update(JSON.stringify(entries)).digest('hex').slice(0, 12);
  return { version, files: entries };
}

const manifest = {
  shell: await bundle(files.filter((f) => !f.startsWith('games/'))),
  games: {},
};
for (const { id } of catalog) {
  manifest.games[id] = await bundle(files.filter((f) => f.startsWith(`games/${id}/`)));
}

const swPath = path.join(dist, 'sw.js');
const sw = await readFile(swPath, 'utf8');
const placeholder = '/*__MANIFEST__*/ null';
if (!sw.includes(placeholder)) throw new Error('sw.js: chybí místo pro manifest');
await writeFile(swPath, sw.replace(placeholder, () => JSON.stringify(manifest)));

console.log(`Hotovo: dist/ (${catalog.length} her, ${files.length + 1} souborů)`);
