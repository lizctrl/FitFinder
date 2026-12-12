import { test, expect, type Page } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';
test.beforeAll(async () => { await mkdir('docs/recovery-originals', { recursive: true }); });
const keys = ['fitfinder.favorites.v1', 'fitfinder.routines.v1', 'fitfinder.training.v1', 'fitfinder.restore.v1', 'fitfinder.live.v1'];
const originals = (page: Page) => page.evaluate(names => Object.fromEntries(names.map(key => [key, localStorage.getItem(key)])), keys);
async function exportRaw(page: Page) {
 const event = page.waitForEvent('download'); await page.getByRole('button', { name: 'Descargar originales', exact: true }).press('Enter'); const download = await event;
 expect(download.suggestedFilename()).toBe('fitfinder-originales-recuperacion.json'); return JSON.parse(await readFile((await download.path())!, 'utf8'));
}
async function openRaw(page: Page) { await page.getByText('Conservar datos originales para recuperación', { exact: true }).click(); }
test('Live ilegible lleva a originales y conserva las cinco claves dañadas sin convertirlas en respaldo válido', async ({ page }, info) => {
 await page.addInitScript(() => {
  localStorage.setItem('fitfinder.favorites.v1', '["ex-01"]'); localStorage.setItem('fitfinder.routines.v1', '{rutinas dañadas');
  localStorage.setItem('fitfinder.training.v1', '{historial privado'); localStorage.setItem('fitfinder.restore.v1', '{journal pendiente'); localStorage.setItem('fitfinder.live.v1', '{sesión incompleta 漢');
 });
 await page.goto('/#live-workout'); const before = await originals(page);
 await expect(page.getByRole('button', { name: 'Preparar sesión', exact: true })).toHaveCount(0);
 await page.screenshot({ path: `docs/recovery-originals/protected-${info.project.name}.jpg`, type: 'jpeg', quality: 90 });
 await page.getByRole('link', { name: 'Conservar los originales para revisión ↗', exact: true }).click(); await openRaw(page);
 await page.getByRole('button', { name: 'Descargar originales', exact: true }).scrollIntoViewIfNeeded();
 await page.screenshot({ path: `docs/recovery-originals/originals-${info.project.name}.jpg`, type: 'jpeg', quality: 90 });
 const file = await exportRaw(page); expect(file.app).toBe('fitfinder-recovery'); expect(file.keys).toEqual(before); expect(await originals(page)).toEqual(before);
 await page.locator('#backup-file').setInputFiles({ name: 'originales.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
 await expect(page.getByRole('region', { name: 'Revisa tu respaldo', exact: true })).toBeHidden(); expect(await originals(page)).toEqual(before);
});
test('consulta puede exportar Live y un fallo de lectura no genera archivo parcial', async ({ page, context }) => {
 await page.addInitScript(() => { localStorage.setItem('fitfinder.live.v1', '{incompleta'); });
 await page.goto('/#catalog'); await expect(page.getByRole('button', { name: 'Gestionar edición entre pestañas', exact: true })).toHaveAttribute('data-write-state', 'editing');
 const reader = await context.newPage();
 try {
  await reader.goto('/#backups'); await expect(reader.getByRole('button', { name: 'Gestionar edición entre pestañas', exact: true })).toHaveAttribute('data-write-state', 'readonly'); const before = await originals(reader); await openRaw(reader);
  const file = await exportRaw(reader); expect(file.keys).toEqual(before); expect(await originals(reader)).toEqual(before);
  await reader.evaluate(() => { const original = Storage.prototype.getItem; Storage.prototype.getItem = function(key) { if (key === 'fitfinder.live.v1') throw new DOMException('blocked', 'SecurityError'); return original.call(this, key); }; });
  const downloads: string[] = []; reader.on('download', download => downloads.push(download.suggestedFilename())); await reader.getByRole('button', { name: 'Descargar originales', exact: true }).click();
  await expect(reader.locator('#backup-status')).toContainText('No se creó una copia parcial'); expect(downloads).toEqual([]); expect(await originals(page)).toEqual(before);
 } finally { await reader.close(); }
});
test('sin red, teclado y alto contraste a 320 px permiten salvar un original ilegible', async ({ page, context }, info) => {
 await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 }); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
 await page.evaluate(() => localStorage.setItem('fitfinder.live.v1', '{interrupción sintética')); await context.setOffline(true);
 try {
  await page.setViewportSize({ width: 320, height: 760 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' }); await page.goto('/#live-workout'); const before = await originals(page);
  await page.getByRole('link', { name: 'Conservar los originales para revisión ↗', exact: true }).press('Enter'); await openRaw(page);
  const file = await exportRaw(page); expect(file.keys).toEqual(before); expect(await originals(page)).toEqual(before);
  await expect(page.getByRole('button', { name: 'Descargar originales', exact: true })).toBeFocused();
  if (info.project.name === 'webkit-mobile') await page.screenshot({ path: 'docs/recovery-originals/offline-contrast-mobile.jpg', type: 'jpeg', quality: 90 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
 } finally { await context.setOffline(false); }
});
