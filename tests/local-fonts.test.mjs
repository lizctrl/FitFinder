import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fontAssets } from '../scripts/font-assets.mjs';

test('fuentes locales íntegras con licencias y cobertura original, sin importación remota', async () => {
  const root = new URL('../public/', import.meta.url);
  const files = await fontAssets(root.pathname);
  assert.equal(files.filter(file => file.endsWith('.woff2')).length, 8);
  const css = await readFile(new URL('../src/styles/fonts.css', import.meta.url), 'utf8');
  for (const file of files.filter(file => file.endsWith('.woff2'))) assert.ok(css.includes('/' + file));
  assert.doesNotMatch(css, /https?:/);
  assert.match(css, /font-weight: 400 700/); assert.match(css, /font-weight: 400 800/);
  assert.equal((css.match(/font-display: swap/g) ?? []).length, 8);
  const main = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.doesNotMatch(main, /fonts\.googleapis|fonts\.gstatic/);
});

test('build rechaza binarios alterados, rutas ajenas y licencias ausentes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fitfinder-fonts-'));
  try {
    await cp(new URL('../public/fonts', import.meta.url), join(root, 'fonts'), { recursive: true });
    const path = join(root, 'fonts/sources.json');
    const metadata = JSON.parse(await readFile(path, 'utf8'));
    const original = await readFile(join(root, 'fonts', metadata.files[0].file));
    await writeFile(join(root, 'fonts', metadata.files[0].file), 'broken');
    await assert.rejects(() => fontAssets(root), /integrity/);
    await writeFile(join(root, 'fonts', metadata.files[0].file), original);
    await writeFile(path, JSON.stringify({ files: [{ file: '../private.woff2' }] }));
    await assert.rejects(() => fontAssets(root), /Unsafe/);
    await writeFile(path, JSON.stringify(metadata));
    await writeFile(join(root, 'fonts/manrope-OFL.txt'), '');
    await assert.rejects(() => fontAssets(root), /license/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
