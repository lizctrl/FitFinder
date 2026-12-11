import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

test('resource budget counts static imports and rejects oversized images', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'fitfinder-budget-'));
  try {
    await Promise.all(['assets', '.vite', 'images/anatomia/responsive'].map(path => mkdir(join(dir, path), { recursive: true })));
    await cp(new URL('../public/fonts', import.meta.url), join(dir, 'fonts'), { recursive: true });
    await writeFile(join(dir, 'index.html'), '<script src="/assets/app.js"></script><link href="/assets/app.css">');
    await writeFile(join(dir, '.vite/manifest.json'), JSON.stringify({
      'index.html': { isEntry: true, file: 'assets/app.js', css: ['assets/app.css'], imports: ['shared'] },
      shared: { file: 'assets/shared.js' },
    }));
    await Promise.all(['app.js', 'shared.js', 'app.css'].map(path => writeFile(join(dir, 'assets', path), 'small')));
    const image = join(dir, 'images/anatomia/responsive/test.webp');
    await writeFile(image, 'small');
    const run = () => spawnSync(process.execPath, ['scripts/check-resource-budget.mjs', dir], { encoding: 'utf8' });
    assert.equal(run().status, 0);
    await writeFile(join(dir, 'assets/shared.js'), randomBytes(60_000));
    const scriptFailure = run();
    assert.equal(scriptFailure.status, 1);
    assert.match(scriptFailure.stdout, /EXCEDE JS inicial gzip/);
    await writeFile(join(dir, 'assets/shared.js'), 'small');
    await writeFile(image, Buffer.alloc(120_001));
    const imageFailure = run();
    assert.equal(imageFailure.status, 1);
    assert.match(imageFailure.stdout, /EXCEDE Ilustración WebP/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
