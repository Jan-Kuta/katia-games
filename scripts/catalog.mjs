import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';

/** Načte a zkontroluje game.json všech her ve složce <root>/games. */
export async function readCatalog(root) {
  const dir = path.join(root, 'games');
  const games = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const id = entry.name;
    if (!/^[a-z0-9-]+$/.test(id)) {
      throw new Error(`games/${id}: název složky smí obsahovat jen a-z, 0-9 a pomlčku`);
    }
    const meta = JSON.parse(await readFile(path.join(dir, id, 'game.json'), 'utf8'));
    for (const key of ['title', 'color']) {
      if (typeof meta[key] !== 'string') throw new Error(`games/${id}/game.json: chybí "${key}"`);
    }
    for (const file of ['index.html', 'icon.svg']) await access(path.join(dir, id, file));
    games.push({ id, title: meta.title, color: meta.color, order: meta.order ?? 100 });
  }
  return games.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}
