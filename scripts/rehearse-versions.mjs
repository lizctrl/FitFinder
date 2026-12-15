import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium, webkit, devices, expect } from '@playwright/test';

// Test-only server and fresh browser contexts. Never targets an existing origin/profile.
if (!/^22\./.test(process.versions.node)) throw Error('Use the official Node 22 runtime for this rehearsal');
const base = resolve(process.argv[2] ?? '');
if (!process.argv[2]) throw Error('Usage: node scripts/rehearse-versions.mjs <isolated archived builds directory>');
const versions = JSON.parse(await readFile(resolve(base, 'versions.json'), 'utf8'));
const output = resolve('validation-results/version-rehearsal');
await mkdir(output, { recursive: true });
const hash = value => createHash('sha256').update(value).digest('hex');
const report = { staticAssetPolicy: 'Both immutable /assets/ sets retained; HTML and worker use selected release only. Local no-store server, not Vercel headers/CDN.', format: 1, startedAt: new Date().toISOString(), node: process.version, versions, syntheticOnly: true, hostingDeployment: false, result: 'running', builds: {}, browsers: [] };
for (const name of ['previous', 'candidate']) {
  const sw = await readFile(resolve(base, name, 'dist/sw.js'), 'utf8');
  const first = sw.split('\n')[0];
  const metadata = JSON.parse(first.slice('const BUILD = '.length, -1));
  report.builds[name] = { version: metadata.version, resources: metadata.entries.length, bytes: metadata.bytes, workerSha256: hash(sw) };
}
assert.notEqual(report.builds.previous.version, report.builds.candidate.version);
const keys = ['fitfinder.training.v1', 'fitfinder.routines.v1', 'fitfinder.favorites.v1', 'fitfinder.live.v1'];
const data = {
  'fitfinder.favorites.v1': ['ex-01', 'ex-18'],
  'fitfinder.routines.v1': [{ id: 'synthetic-month', name: 'ENSAYO SINTÉTICO', items: [], groups: [{ id: 'synthetic-day', day: 'Lunes', scheduledDate: '2026-12-14', name: 'Fuerza sintética', items: [{ exerciseId: 'ex-01', sets: 2, reps: 8, restSeconds: 60 }, { exerciseId: 'ex-18', sets: 1, reps: 0, durationSeconds: 30 }] }] }],
  'fitfinder.training.v1': { version: 1, preferences: null, sessions: [
    { id: 'synthetic-legacy', date: '2026-12-10', name: 'Agregado anterior', minutes: 20, items: [{ exerciseId: 'ex-01', sets: 2, reps: 8, loadKg: 15 }] },
    { id: 'synthetic-time', date: '2026-12-11', name: 'Duración explícita', minutes: 10, items: [{ exerciseId: 'ex-18', sets: 1, reps: 0, loadKg: 0, setDetails: [{ durationSeconds: 30, reps: 0, loadKg: 0, kind: 'work' }] }] },
    { id: 'synthetic-side', date: '2026-12-12', name: 'Cada lado', minutes: 15, items: [{ exerciseId: 'ex-07', sets: 1, reps: 8, loadKg: 5, setDetails: [{ repSide: 'each', reps: 8, loadKg: 5, kind: 'work', note: 'Solo datos sintéticos' }] }] },
  ] },
};
const snapshot = page => page.evaluate(names => Object.fromEntries(names.map(key => [key, localStorage.getItem(key)])), keys);
const content = backup => ({ favorites: backup.favorites, routines: backup.routines, training: backup.training });
async function settings(page, origin) {
  await page.goto(origin + '/#backups');
  const details = page.locator('.offline-settings');
  await expect(details).toBeVisible();
  if (await details.getAttribute('open') === null) await details.locator('summary').first().click();
}
async function download(page) {
  const event = page.waitForEvent('download');
  await page.locator('#backup-export').click();
  return JSON.parse(await readFile(await (await event).path(), 'utf8'));
}
async function activeVersion(page) {
  return page.evaluate(async () => {
    const sw = navigator.serviceWorker.controller;
    if (!sw) return null;
    const channel = new MessageChannel();
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(Error('Worker STATUS timeout')), 5000);
      channel.port1.onmessage = event => { clearTimeout(timeout); channel.port1.close(); resolve(event.data.version); };
      sw.postMessage({ type: 'STATUS' }, [channel.port2]);
    });
  });
}
async function checkAndActivate(page, origin, version) {
  await settings(page, origin);
  await page.locator('.offline-check').click();
  await expect(page.locator('.offline-update')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.offline-update')).toBeEnabled();
  const load = page.waitForEvent('load');
  await page.locator('.offline-update').click();
  await load;
  await expect.poll(() => activeVersion(page)).toBe(version);
}
for (const [name, engine, options] of [['chromium-desktop', chromium, devices['Desktop Chrome']], ['webkit-mobile', webkit, devices['iPhone 13']]]) {
  let selected = 'previous';
  const entry = { name, result: 'running', phases: [] };
  report.browsers.push(entry);
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://127.0.0.1');
      const path = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      if (path.startsWith('/api/')) { response.writeHead(503); response.end('Test-only: no API'); return; }
      const root = resolve(base, selected, 'dist');
      const file = resolve(root, '.' + path);
      if (!file.startsWith(root + sep)) throw Error('Invalid path');
      let bytes;
      try { bytes = await readFile(file); }
      catch (error) {
        // Keep previous immutable hashed assets for an open preceding release.
        // Do not fall back HTML or worker; no fabricated version metadata.
        if (!path.startsWith('/assets/')) throw error;
        bytes = await readFile(resolve(base, selected === 'previous' ? 'candidate' : 'previous', 'dist', '.' + path));
      }
      const types = { '.js': 'application/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.woff2': 'font/woff2' };
      response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store', 'Service-Worker-Allowed': '/' });
      response.end(bytes);
    } catch { response.writeHead(404); response.end('missing test asset'); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await engine.launch();
    entry.browserVersion = browser.version();
    const context = await browser.newContext({ ...options, timezoneId: 'America/Costa_Rica' });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-15T18:00:00Z'));
    await page.route('https://fonts.googleapis.com/**', route => route.abort());
    await page.route('https://fonts.gstatic.com/**', route => route.abort());
    await page.goto(origin + '/#catalog');
    await page.evaluate(seed => { for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, JSON.stringify(value)); }, data);
    await page.reload(); // Load the fixture through the real stores, not stale in-memory state.
    await settings(page, origin);
    const before = await download(page);
    assert.deepEqual(content(before), { favorites: data['fitfinder.favorites.v1'], routines: data['fitfinder.routines.v1'], training: data['fitfinder.training.v1'] });
    await writeFile(resolve(output, name + '-before-backup.json'), JSON.stringify(before, null, 2));
    await page.locator('.offline-prepare').click();
    await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 30000 });
    await expect.poll(() => activeVersion(page)).toBe(report.builds.previous.version);
    entry.phases.push({ phase: 'previous export and real offline preparation', result: 'passed', sessions: 3 });
    await page.goto(origin + '/#live-workout');
    await page.getByRole('checkbox', { name: 'Sentadilla · Piernas', exact: true }).check();
    await page.getByRole('button', { name: 'Preparar sesión', exact: true }).click();
    const prepared = await snapshot(page);
    selected = 'candidate';
    await settings(page, origin);
    await page.locator('.offline-check').click();
    await expect(page.locator('.offline-update')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('.offline-update')).toBeDisabled();
    assert.deepEqual(await snapshot(page), prepared);
    entry.phases.push({ phase: 'real candidate update blocked with prepared Live', result: 'passed' });
    await page.goto(origin + '/#live-workout');
    await page.getByText('Cancelar entrenamiento', { exact: true }).click();
    await page.getByRole('button', { name: 'Confirmar cancelación', exact: true }).click();
    const cancelled = await snapshot(page);
    await checkAndActivate(page, origin, report.builds.candidate.version);
    assert.deepEqual(await snapshot(page), cancelled);
    await settings(page, origin);
    assert.deepEqual(content(await download(page)), content(before));
    await context.setOffline(true);
    const offlineResponse = await page.reload();
    assert.equal(offlineResponse.fromServiceWorker(), true);
    assert.deepEqual(await snapshot(page), cancelled);
    await context.setOffline(false);
    await page.locator('.offline-settings').scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(output, name + '-updated.png'), fullPage: false });
    entry.phases.push({ phase: 'candidate activation, exact data/export preservation and offline reload', result: 'passed' });
    await page.goto(origin + '/#live-workout');
    await page.getByRole('checkbox', { name: 'Sentadilla · Piernas', exact: true }).check();
    await page.getByRole('button', { name: 'Preparar sesión', exact: true }).click();
    await page.getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click();
    const row = page.locator('.live-set').first();
    await row.getByLabel('Repeticiones', { exact: true }).fill('8');
    await row.getByLabel('Carga (kg)', { exact: true }).fill('10');
    await row.getByRole('button', { name: 'Completar serie', exact: true }).click();
    await page.getByRole('button', { name: 'Revisar y finalizar', exact: true }).click();
    await page.getByRole('button', { name: 'Confirmar y guardar sesión', exact: true }).click();
    await expect(page.locator('.live-success')).toBeVisible();
    await settings(page, origin);
    const after = await download(page);
    assert.equal(after.training.sessions.length, 4);
    for (const session of before.training.sessions) assert.deepEqual(after.training.sessions.find(value => value.id === session.id), session);
    const newSession = after.training.sessions.find(value => !before.training.sessions.some(old => old.id === value.id));
    assert.equal(newSession.items[0].setDetails[0].reps, 8);
    assert.equal(newSession.items[0].setDetails[0].loadKg, 10);
    await writeFile(resolve(output, name + '-candidate-backup.json'), JSON.stringify(after, null, 2));
    const newest = await snapshot(page);
    entry.phases.push({ phase: 'candidate writes one synthetic partial session; original sessions preserved', result: 'passed', sessions: 4 });
    selected = 'previous';
    await checkAndActivate(page, origin, report.builds.previous.version);
    assert.deepEqual(await snapshot(page), newest);
    await settings(page, origin);
    assert.deepEqual(content(await download(page)), content(after));
    await page.goto(origin + '/#home');
    await expect(page.locator('.ff-progress [data-metric="sessions"]>strong')).toHaveText('4');
    await context.setOffline(true);
    assert.equal((await page.reload()).fromServiceWorker(), true);
    await expect(page.locator('.ff-progress [data-metric="sessions"]>strong')).toHaveText('4');
    await context.setOffline(false);
    await page.locator('.ff-progress [data-metric="sessions"]').scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(output, name + '-reverted.png'), fullPage: false });
    entry.phases.push({ phase: 'hosting rollback does not erase newer data; old app reads four sessions and works offline', result: 'passed' });
    await page.goto(origin + '/#catalog');
    await page.getByRole('button', { name: 'Guardar en favoritos: Peso muerto rumano', exact: true }).click();
    const oldWrite = await snapshot(page);
    assert.equal(oldWrite['fitfinder.training.v1'], newest['fitfinder.training.v1']);
    assert.deepEqual(JSON.parse(oldWrite['fitfinder.favorites.v1']), ['ex-01', 'ex-18', 'ex-02']);
    selected = 'candidate';
    await checkAndActivate(page, origin, report.builds.candidate.version);
    assert.deepEqual(await snapshot(page), oldWrite);
    entry.phases.push({ phase: 'old app favorite write preserves newer training, then second upgrade preserves both', result: 'passed' });
    selected = 'previous'; // Empty recovery context reads the previous app directly, without a worker.
    const restored = await browser.newContext({ ...options, timezoneId: 'America/Costa_Rica' });
    const fresh = await restored.newPage();
    await fresh.clock.setFixedTime(new Date('2026-12-15T18:00:00Z'));
    await fresh.goto(origin + '/#backups');
    await fresh.locator('#backup-file').setInputFiles({ name: 'synthetic-candidate.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(after)) });
    await expect(fresh.locator('.backup-preview')).toBeVisible();
    await fresh.locator('#backup-confirm').click();
    await expect(fresh.locator('#backup-status')).toContainText('4 sesiones');
    assert.deepEqual(content(await download(fresh)), content(after));
    await restored.close();
    entry.phases.push({ phase: 'candidate backup restored using old app in separate empty context', result: 'passed' });
    const earlierContext = await browser.newContext({ ...options, timezoneId: 'America/Costa_Rica' });
    const earlier = await earlierContext.newPage();
    await earlier.clock.setFixedTime(new Date('2026-12-15T18:00:00Z'));
    await earlier.goto(origin + '/#backups');
    await earlier.locator('#backup-file').setInputFiles({ name: 'synthetic-before.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(before)) });
    await expect(earlier.locator('.backup-preview')).toBeVisible();
    await earlier.locator('#backup-confirm').click();
    await expect(earlier.locator('#backup-status')).toContainText('3 sesiones');
    assert.deepEqual(content(await download(earlier)), content(before));
    await earlierContext.close();
    entry.phases.push({ phase: 'pre-update backup restored separately: only its three sessions, not newer fourth session', result: 'passed' });
    // A pre-update backup is a separate recovery choice, not a hosting rollback.
    assert.equal(before.training.sessions.length, 3);
    assert.equal(after.training.sessions.length, 4);
    entry.recoveryLimit = 'Restoring only the earlier snapshot into an empty context cannot recover the fourth session; preserve newer backup too. No personal restore performed.';
    await context.close();
    entry.result = 'passed';
  } catch (error) {
    entry.result = 'failed'; entry.error = error.stack; process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
    await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2));
  }
}
report.result = report.browsers.every(entry => entry.result === 'passed') ? 'passed' : 'failed';
report.finishedAt = new Date().toISOString();
await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
