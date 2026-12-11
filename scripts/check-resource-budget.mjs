import { readFile, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fontAssets } from './font-assets.mjs';
import { gzipSync } from 'node:zlib';

// Run after a fresh production build. Gzip is a comparable estimate, not wire traffic.
const root = resolve(process.argv[2] ?? 'dist');
const html = await readFile(join(root, 'index.html'), 'utf8');
const initial = [...new Set([...html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+\.(?:js|css))"/g)].map(match => match[1]))];
const manifest = JSON.parse(await readFile(join(root, '.vite/manifest.json'), 'utf8'));
const visited = new Set();
function collect(key) {
  if (visited.has(key)) return;
  visited.add(key);
  const chunk = manifest[key];
  if (!chunk) throw new Error(`Dependencia inicial ausente: ${key}`);
  for (const file of [chunk.file, ...(chunk.css ?? [])]) {
    const path = `/${file}`;
    if (!initial.includes(path)) initial.push(path);
  }
  for (const dependency of chunk.imports ?? []) collect(dependency);
}
for (const [key, chunk] of Object.entries(manifest)) if (chunk.isEntry) collect(key);
if (!initial.some(path => path.endsWith('.js')) || !initial.some(path => path.endsWith('.css'))) {
  throw new Error('No se encontraron JS y CSS iniciales en dist/index.html');
}
let failed = false;
function check(label, actual, limit) {
  const ok = actual <= limit;
  failed ||= !ok;
  console.log(`${ok ? 'OK' : 'EXCEDE'} ${label}: ${actual.toLocaleString('en-US')} / ${limit.toLocaleString('en-US')} bytes`);
}
for (const [extension, limit] of [['js', 50_000], ['css', 22_000]]) {
  let bytes = 0;
  for (const path of initial.filter(path => path.endsWith(`.${extension}`))) {
    bytes += gzipSync(await readFile(join(root, path.slice(1)))).length;
  }
  check(`${extension.toUpperCase()} inicial gzip`, bytes, limit);
}
const assets = await readdir(join(root, 'assets'));
for (const name of assets.filter(name => name.endsWith('.js'))) {
  check(`Chunk JS gzip ${name}`, gzipSync(await readFile(join(root, 'assets', name))).length, 160_000);
}
const imageDir = join(root, 'images/anatomia/responsive');
const images = (await readdir(imageDir)).filter(name => name.endsWith('.webp'));
if (!images.length) throw new Error('Faltan las ilustraciones WebP de producción');
let total = 0;
let largest = 0;
for (const name of images) {
  const bytes = (await readFile(join(imageDir, name))).length;
  total += bytes;
  largest = Math.max(largest, bytes);
}
check('Colección WebP completa', total, 2_500_000);
check('Ilustración WebP más pesada', largest, 120_000);
const fonts = (await fontAssets(root)).filter(file => file.endsWith('.woff2'));
let fontBytes = 0;
for (const file of fonts) fontBytes += (await readFile(join(root, file))).length;
check('Fuentes WOFF2 locales', fontBytes, 150_000);
if (failed) process.exitCode = 1;
