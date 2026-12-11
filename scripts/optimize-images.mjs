import { execFileSync } from 'node:child_process';
import { readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
const root = process.cwd();
const folder = resolve(root, 'src/assets/characters');
const tools = resolve(root, '.incursion-image-tools');
try {
  // Keep the application lockfile unchanged; build-only pinned image encoder.
  const require = createRequire(resolve(tools, 'package.json'));
  let sharp;
  try { sharp = require('sharp'); } catch {
    execFileSync('npm', ['install','--prefix',tools,'--no-package-lock','--no-save','--no-audit','--no-fund','sharp@0.33.5'], {stdio:'inherit', timeout:120000});
    sharp = require('sharp');
  }
  for (const file of await readdir(folder)) {
    if (!/\.(jpe?g|png)$/i.test(file)) continue;
    const input = resolve(folder,file);
    const stem = input.replace(/\.(jpe?g|png)$/i,'');
    // Exact-width variants allow accurate srcset selection; preserve aspect ratio.
    await sharp(input).rotate().resize({width:960}).webp({quality:76,effort:4}).toFile(stem+'.webp');
    await sharp(input).rotate().resize({width:480}).webp({quality:72,effort:4}).toFile(stem+'.mobile.webp');
    console.log(file, (await stat(input)).size, '->', (await stat(stem+'.webp')).size, '/', (await stat(stem+'.mobile.webp')).size);
  }
} catch (error) {
  console.warn('Image optimization unavailable; original images remain usable.', error.message);
}
