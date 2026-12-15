// Takes the entry's screenshots: real renders of the game in headless Chrome at 1280 × 720 and
// device scale 1, each staged by the game's own ?shot= scene, saved as JPEG under 256 KiB.
// Needs the dev server (node tools/serve.mjs) on BASE. Usage: node tools/shoot.mjs [outDir]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openChrome } from './chrome.mjs';

const repo = fileURLToPath(new URL('..', import.meta.url));
const outDir = process.argv[2] ?? join(repo, 'screenshots');
const BASE = process.env.BASE ?? 'http://localhost:8137/game/index.html';
const LIMIT = 256 * 1024;
const shots = JSON.parse(readFileSync(join(repo, 'shots.json'), 'utf8'));

const chrome = await openChrome();
mkdirSync(outDir, { recursive: true });
try {
  for (const s of shots) {
    await chrome.goto(`${BASE}${s.query}`, '__shotReady');
    let quality = 92;
    let bytes = await chrome.jpeg(quality);
    while (bytes.length > LIMIT && quality > 40) {
      quality -= 4;
      bytes = await chrome.jpeg(quality);
    }
    writeFileSync(join(outDir, s.name), bytes);
    console.log(`${s.name}: ${bytes.length} bytes, quality ${quality}`);
  }
} finally {
  chrome.close();
}
