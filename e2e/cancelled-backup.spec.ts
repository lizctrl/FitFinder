import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const live = (page: Page) => page.locator('#live-workout');
const data = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.live.v1')!));
const saved = (page: Page) => page.evaluate(() => Object.fromEntries(['fitfinder.training.v1', 'fitfinder.routines.v1', 'fitfinder.favorites.v1'].map(key => [key, localStorage.getItem(key)])));
async function prepare(page: Page, name = 'Portabilidad sintética') {
 await page.goto('/#live-workout'); await live(page).getByRole('textbox', { name: 'Nombre del entrenamiento', exact: true }).fill(name);
 await live(page).getByRole('checkbox', { name: 'Sentadilla · Piernas', exact: true }).check(); await live(page).getByRole('button', { name: 'Preparar sesión', exact: true }).click();
}
async function cancel(page: Page) {
 await live(page).getByText('Cancelar entrenamiento', { exact: true }).click(); await live(page).getByRole('button', { name: 'Confirmar cancelación', exact: true }).click();
}
async function file(page: Page) {
 const event = page.waitForEvent('download'); await live(page).getByRole('button', { name: 'Descargar sesión cancelada', exact: true }).click(); const download = await event;
 expect(download.suggestedFilename()).toMatch(/^fitfinder-sesion-cancelada-/); return (await download.path())!;
}
async function choose(page: Page, path: string) {
 const details = live(page).locator('.live-backup details'); if (!await details.evaluate(el => (el as HTMLDetailsElement).open)) await details.locator('summary').click();
 await live(page).getByLabel('Restaurar sesión', { exact: true }).setInputFiles(path);
}
test('descarga cancelada restaura en navegador nuevo sin archivar y recupera las series originales', async ({ page, browser }) => {
 await prepare(page); await live(page).getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click();
 await live(page).getByRole('spinbutton', { name: 'Repeticiones', exact: true }).first().fill('8'); await live(page).getByRole('spinbutton', { name: 'Carga (kg)', exact: true }).first().fill('12'); await live(page).getByRole('button', { name: 'Completar serie', exact: true }).first().click(); await cancel(page);
 const before = await data(page), original = await saved(page); const path = await file(page); const envelope = JSON.parse(await readFile(path, 'utf8')); expect(envelope.workout).toEqual(before); expect(await data(page)).toEqual(before); expect(await saved(page)).toEqual(original);
 const context = await browser.newContext(); const target = await context.newPage();
 try {
  await target.goto('/#live-workout'); const targetSaved = await saved(target); await choose(target, path);
  await expect(live(target).locator('.live-backup-preview')).toContainText('cancelada; no se guarda en el historial'); expect(await data(target)).toBeNull();
  await live(target).getByRole('button', { name: 'Cancelar restauración', exact: true }).click(); expect(await data(target)).toBeNull();
  await choose(target, path); await live(target).getByRole('button', { name: 'Confirmar restauración', exact: true }).click();
  expect(await data(target)).toEqual({ ...before, revision: before.revision + 1 }); expect(await saved(target)).toEqual(targetSaved);
  await target.reload(); await live(target).getByRole('button', { name: 'Recuperar entrenamiento cancelado', exact: true }).click();
  const restored = await data(target); expect(restored.status).toBe('paused'); expect(restored.id).toBe(before.id); expect(restored.date).toBe(before.date); expect(restored.elapsedMs).toBe(before.elapsedMs); expect(restored.exercises).toEqual(before.exercises);
  expect(await saved(target)).toEqual(targetSaved);
 } finally { await context.close(); }
});
test('avisa antes de reemplazar una cancelada y rechaza una revisión obsoleta sin tocar datos', async ({ page }) => {
 await prepare(page, 'Primera copia'); await cancel(page); const path = await file(page);
 await choose(page, path); await expect(live(page).locator('.live-backup-target')).toContainText('Se reemplazará la copia cancelada «Primera copia»');
 await live(page).getByRole('button', { name: 'Recuperar entrenamiento cancelado', exact: true }).click(); const before = await data(page);
 await live(page).getByRole('button', { name: 'Confirmar restauración', exact: true }).click(); expect(await data(page)).toEqual(before); await expect(live(page).locator('.live-backup-status')).toContainText('La sesión local cambió');
 await choose(page, path); await live(page).getByRole('button', { name: 'Confirmar restauración', exact: true }).click(); expect(await data(page)).toEqual(before); await expect(live(page).locator('.live-backup-status')).toContainText('No se pudo restaurar');
});
test('restauración cancelada offline conserva foco y datos a 320 px', async ({ page, context }) => {
 await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 }); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
 await prepare(page); await cancel(page); const before = await data(page); const path = await file(page); await context.setOffline(true);
 try {
  await page.setViewportSize({ width: 320, height: 760 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' }); await choose(page, path);
  await expect(live(page).locator('.live-backup-preview h3')).toBeFocused(); await live(page).getByRole('button', { name: 'Cancelar restauración', exact: true }).press('Enter'); await expect(live(page).getByLabel('Restaurar sesión', { exact: true })).toBeFocused(); expect(await data(page)).toEqual(before);
  await choose(page, path); await live(page).getByRole('button', { name: 'Confirmar restauración', exact: true }).press('Enter'); await expect(live(page).getByLabel('Restaurar sesión', { exact: true })).toBeFocused(); expect((await data(page)).status).toBe('cancelled');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
 } finally { await context.setOffline(false); }
});
