import { test, expect, type Page } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';
import { releaseEditor, acquireEditor } from './helpers/write-access';
const live = (page: Page) => page.locator('#live-workout');
const disk = (page: Page) => page.evaluate(() => localStorage.getItem('fitfinder.live.v1'));
const history = (page: Page) => page.evaluate(() => localStorage.getItem('fitfinder.training.v1'));
async function block(page: Page, value: boolean) { await page.evaluate(value => { (window as unknown as { blockLive: boolean }).blockLive = value; }, value); }
async function prepare(page: Page) {
 await page.goto('/#live-workout'); await live(page).getByRole('checkbox', { name: 'Sentadilla · Piernas', exact: true }).check(); await live(page).getByRole('button', { name: 'Preparar sesión', exact: true }).click();
}
test.beforeEach(async ({ page }) => {
 await mkdir('docs/live-save-retry', { recursive: true });
 await page.addInitScript(() => {
  const original = Storage.prototype.setItem; (window as unknown as { blockLive: boolean }).blockLive = false;
  Storage.prototype.setItem = function(key, value) { if (key === 'fitfinder.live.v1' && (window as unknown as { blockLive: boolean }).blockLive) throw new DOMException('synthetic quota', 'QuotaExceededError'); return original.call(this, key, value); };
 });
});
test('un fallo al editar muestra reintento sin perder foco; exporta memoria y persiste sin cambiar las series', async ({ page }, info) => {
 await prepare(page); const before = await disk(page); await block(page, true); const reps = live(page).getByRole('spinbutton', { name: 'Repeticiones', exact: true }).first(); await reps.fill('8');
 await expect(reps).toBeFocused(); const retry = live(page).getByRole('button', { name: 'Reintentar guardado de sesión', exact: true }); await expect(retry).toBeVisible(); expect(await disk(page)).toBe(before);
 await retry.press('Enter'); expect(await disk(page)).toBe(before); await expect(retry).toBeFocused(); await expect(retry).toBeVisible();
 expect(((await live(page).locator('.live-feedback').innerText()).match(/no se pudo guardar/g) ?? []).length).toBe(1);
 await page.screenshot({ path: `docs/live-save-retry/pending-${info.project.name}.jpg`, type: 'jpeg', quality: 90 });
 await live(page).getByText('Protege esta sesión', { exact: true }).click(); const event = page.waitForEvent('download'); await live(page).getByRole('button', { name: 'Descargar sesión', exact: true }).click(); const file = JSON.parse(await readFile((await (await event).path())!, 'utf8')); expect(file.workout.exercises[0].sets[0].reps).toBe(8);
 await block(page, false); await retry.click(); await expect(live(page).locator('.live-feedback')).toBeFocused(); await expect(retry).toBeHidden(); const saved = JSON.parse((await disk(page))!); expect(saved.exercises).toEqual(file.workout.exercises); expect(saved.status).toBe('prepared'); expect(await history(page)).toBeNull();
 await page.reload(); await expect(live(page).getByRole('spinbutton', { name: 'Repeticiones', exact: true }).first()).toHaveValue('8');
});
test('reintenta el cierre offline sin archivar una segunda vez a 320 px', async ({ page, context }, info) => {
 await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 }); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);
 try {
  await page.setViewportSize({ width: 320, height: 760 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' }); await prepare(page); await live(page).getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click(); await live(page).getByRole('button', { name: 'Completar serie', exact: true }).first().click();
  await live(page).getByRole('button', { name: 'Revisar y finalizar', exact: true }).click(); await block(page, true); await live(page).getByRole('button', { name: 'Confirmar y guardar sesión', exact: true }).click(); const archived = await history(page); expect(JSON.parse(archived!).sessions).toHaveLength(1); expect(JSON.parse((await disk(page))!).status).toBe('running');
  const retry = live(page).getByRole('button', { name: 'Reintentar guardado de sesión', exact: true }); await expect(retry).toBeVisible(); await block(page, false); await retry.press('Enter'); await expect(live(page).locator('.live-feedback')).toBeFocused(); expect(JSON.parse((await disk(page))!).status).toBe('completed'); expect(await history(page)).toBe(archived);
  await page.screenshot({ path: `docs/live-save-retry/saved-${info.project.name}.jpg`, type: 'jpeg', quality: 90 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await page.reload(); expect(await history(page)).toBe(archived); await expect(retry).toBeHidden();
 } finally { await context.setOffline(false); }
});
test('consulta y conflicto con otra pestaña rechazan reintento conservando el borrador', async ({ page, context }) => {
 await prepare(page); await block(page, true); await live(page).getByRole('spinbutton', { name: 'Repeticiones', exact: true }).first().fill('8'); await releaseEditor(page);
 const other = await context.newPage();
 try {
  await other.goto('/#live-workout'); await acquireEditor(other); await live(other).getByRole('spinbutton', { name: 'Repeticiones', exact: true }).first().fill('10'); await live(other).getByRole('spinbutton', { name: 'Repeticiones', exact: true }).first().press('Tab'); const newer = await disk(other);
  const retry = live(page).getByRole('button', { name: 'Reintentar guardado de sesión', exact: true }); await retry.click(); expect(await disk(page)).toBe(newer); await expect(retry).toBeVisible(); await expect(live(page).getByRole('spinbutton', { name: 'Repeticiones', exact: true }).first()).toHaveValue('8');
  await releaseEditor(other); await acquireEditor(page); await block(page, false); await retry.click(); expect(await disk(page)).toBe(newer); await expect(live(page).locator('.live-feedback')).toContainText('Otra pestaña'); await expect(retry).toBeVisible();
 } finally { await other.close(); }
});
