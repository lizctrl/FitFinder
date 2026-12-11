import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

/** Local, pinned font files; never fetch dependencies during a build. */
export async function fontAssets(root) {
  const metadata = JSON.parse(await readFile(join(root, 'fonts/sources.json'), 'utf8'));
  if (!Array.isArray(metadata.files) || !metadata.files.length) throw Error('Missing local fonts');
  const files = new Set(['fonts/sources.json', 'fonts/dmsans-OFL.txt', 'fonts/manrope-OFL.txt']);
  let total = 0;
  for (const entry of metadata.files) {
    if (!/^[a-z0-9-]+\.woff2$/.test(entry.file ?? '') || files.has(`fonts/${entry.file}`)) throw Error('Unsafe or duplicate font file');
    const bytes = await readFile(join(root, 'fonts', entry.file));
    if (bytes.toString('ascii', 0, 4) !== 'wOF2' || bytes.length !== entry.bytes || createHash('sha256').update(bytes).digest('hex') !== entry.sha256) throw Error(`Font integrity mismatch: ${entry.file}`);
    files.add(`fonts/${entry.file}`); total += bytes.length;
  }
  if (total > 150_000) throw Error('Local font collection exceeds 150 KB');
  for (const name of ['dmsans', 'manrope']) {
    const license = await readFile(join(root, `fonts/${name}-OFL.txt`), 'utf8');
    if (!license.includes('SIL OPEN FONT LICENSE Version 1.1') || !license.includes('Copyright')) throw Error('Missing font license');
  }
  return [...files].sort();
}
