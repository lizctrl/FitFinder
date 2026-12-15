import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fontAssets } from './font-assets.mjs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Explicit offline scope: app screens and WebP illustrations; no PDF or remote data. */
export async function buildOffline(root, responseHeaders) {
  const headers = responseHeaders ?? JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).headers;
  const manifest = JSON.parse(await readFile(join(root, '.vite/manifest.json'), 'utf8'));
  const files = new Set(['index.html', 'favicon.svg', 'app-icon.svg', 'app.webmanifest', 'images/brand/training-editorial.webp', 'images/exercise-pending.svg']);
  for (const file of await fontAssets(root)) files.add(file);
  const visited = new Set();
  function visit(key) {
    if (visited.has(key)) return;
    visited.add(key);
    const entry = manifest[key];
    if (!entry) throw Error(`Missing offline screen: ${key}`);
    files.add(entry.file);
    for (const css of entry.css ?? []) files.add(css);
    for (const dependency of entry.imports ?? []) visit(dependency);
  }
  for (const key of ['index.html', 'src/components/routines-view.ts', 'src/components/assistant-panel.ts', 'src/assistant/hybrid.ts', 'src/components/live-workout.ts', 'src/components/rep-side-control.ts', 'src/components/record-reference.ts', 'src/components/exercise-detail.ts', 'src/components/body-intelligence.ts', 'src/components/progress-center.ts', 'src/components/offline-panel.ts', 'src/components/series-record-editor.ts', 'src/components/session-diary.ts', 'src/components/backup-panel.ts', 'src/components/support-diagnostics.ts', 'src/components/proposal-undo.ts', 'src/components/training-import-review.ts', 'src/components/training-delete-review.ts', 'src/services/training-export.ts', 'src/components/write-access-dialog.ts']) visit(key);
  // Include every generated content batch so unopened fichas work after offline preparation.
  for (const key of Object.keys(manifest).filter(key => key.startsWith('src/data/catalog-content/'))) visit(key);
  for (const file of await readdir(join(root, 'images/anatomia/responsive'))) if (/^[a-z0-9-]+\.webp$/.test(file)) files.add(`images/anatomia/responsive/${file}`);
  const entries = [];
  for (const file of [...files].sort()) {
    if (file.includes('..') || file.startsWith('/') || /(?:routine-pdf|html2canvas|purify|index\.es)-/.test(file)) throw Error(`Unsafe offline asset: ${file}`);
    const content = await readFile(join(root, file));
    entries.push({ url: file === 'index.html' ? '/' : `/${file}`, integrity: `sha256-${createHash('sha256').update(content).digest('base64')}`, bytes: content.length });
  }
  const bytes = entries.reduce((sum, entry) => sum + entry.bytes, 0);
  if (bytes > 4_000_000) throw Error('Offline download exceeds 4 MB');
  const template = await readFile(new URL('../src/offline/worker.js', import.meta.url), 'utf8');
  const version = createHash('sha256').update(JSON.stringify(entries)).update(template).update(JSON.stringify(headers)).digest('hex').slice(0, 16);
  await writeFile(join(root, 'sw.js'), `const BUILD = ${JSON.stringify({ version, entries, bytes })};\n${template}`);
  console.log(`Offline: ${entries.length} recursos, ${bytes} bytes, versión ${version}`);
  return { version, entries, bytes };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildOffline(resolve(process.argv[2] ?? 'dist'));
