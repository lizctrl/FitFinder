import { readFile, readdir, lstat, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export async function verifyBuild(directory = 'dist', project = '.') {
  const root = await realpath(resolve(directory));
  const safe = async file => {
    if (typeof file !== 'string' || !file || file.startsWith('/') || file.split('/').some(part => part === '..') || !/^[\p{L}\p{M}\p{N}_./-]+$/u.test(file)) throw Error('Unsafe artifact path');
    const path = resolve(root, file), target = await realpath(path);
    if (!target.startsWith(root + sep) || !(await lstat(path)).isFile() || (await lstat(path)).isSymbolicLink()) throw Error('Unsafe artifact file');
    return readFile(path);
  };
  const manifest = JSON.parse(await safe('.vite/manifest.json'));
  if (!manifest['index.html']?.isEntry) throw Error('Missing entry manifest');
  for (const entry of Object.values(manifest)) {
    for (const file of [entry.file, ...(entry.css ?? []), ...(entry.assets ?? [])]) await safe(file);
    for (const key of [...(entry.imports ?? []), ...(entry.dynamicImports ?? [])]) if (!manifest[key]) throw Error('Missing manifest dependency');
  }
  const html = (await safe('index.html')).toString();
  if (!html.includes('/' + manifest['index.html'].file)) throw Error('Entry does not match HTML');
  const worker = (await safe('sw.js')).toString();
  const first = worker.slice(0, worker.indexOf('\n'));
  if (!first.startsWith('const BUILD = ') || !first.endsWith(';')) throw Error('Missing offline metadata');
  const build = JSON.parse(first.slice(14, -1));
  if (!Array.isArray(build.entries) || !build.entries.length) throw Error('Missing offline entries');
  const urls = new Set(); let bytes = 0;
  for (const entry of build.entries) {
    if (typeof entry.url !== 'string' || !entry.url.startsWith('/') || urls.has(entry.url)) throw Error('Invalid offline URL');
    urls.add(entry.url); const content = await safe(entry.url === '/' ? 'index.html' : entry.url.slice(1));
    if (entry.bytes !== content.length || entry.integrity !== 'sha256-' + createHash('sha256').update(content).digest('base64')) throw Error('Offline integrity mismatch');
    bytes += content.length;
  }
  if (!urls.has('/') || bytes !== build.bytes || bytes > 4_000_000) throw Error('Offline size mismatch');
  const template = await readFile(resolve(project, 'src/offline/worker.js'), 'utf8');
  const headers = JSON.parse(await readFile(resolve(project, 'vercel.json'), 'utf8')).headers;
  const version = createHash('sha256').update(JSON.stringify(build.entries)).update(template).update(JSON.stringify(headers)).digest('hex').slice(0, 16);
  if (build.version !== version || worker !== first + '\n' + template) throw Error('Offline policy or template mismatch');
  const files = [];
  async function walk(dir) {
    for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
      const path = resolve(dir, entry.name);
      if (entry.isSymbolicLink()) throw Error('Symlink in build');
      if (entry.isDirectory()) await walk(path);
      else { const file = relative(root, path).split(sep).join('/'); const data = await safe(file); files.push({ file, bytes: data.length, sha256: digest(data) }); }
    }
  }
  await walk(root); files.sort((a,b) => a.file.localeCompare(b.file));
  return { format: 1, fingerprint: digest(JSON.stringify(files)), offline: { version, count: build.entries.length, bytes }, files };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { const result = await verifyBuild(process.argv[2] ?? 'dist'); console.log(`Artifacts OK: ${result.files.length} files; SHA-256 ${result.fingerprint}; offline ${result.offline.count} resources`); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
