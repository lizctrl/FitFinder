import { acquireEditor, releaseEditor } from './helpers/write-access';
import { test, expect, type Page } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
const key = 'fitfinder.training.v1';
const original = { id: 'session-metadata', name: 'Piernas registradas', date: '2026-12-09', minutes: 30, durationSeconds: 1812, source: 'plan/grupo', notes: 'Notas originales', items: [{ exerciseId: 'ex-01', sets: 2, reps: 10, loadKg: 20.25, notes: 'Nota del ejercicio', setDetails: [{ reps: 10, loadKg: 5, kind: 'warmup' }, { reps: 8, loadKg: 20.25, kind: 'work', rpe: 8, note: 'Serie real' }] }] };
const form = (page: Page) => page.getByRole('form', { name: 'Corregir datos de la sesión', exact: true });
const stored = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
async function diary(page: Page) { await page.goto('/#home'); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await expect(page.locator('.diary-session')).toHaveCount(1); }
async function edit(page: Page) { await page.locator('[data-edit-session]').click(); await expect(form(page)).toBeVisible(); }
async function save(page: Page) { await form(page).getByRole('button', { name: 'Guardar datos de la sesión', exact: true }).click(); }
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', r => r.abort()); await page.route('https://fonts.gstatic.com/**', r => r.abort());
  await page.addInitScript(({ key, original }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions: [original] })); }, { key, original });
});

test('cancela sin guardar y corrige nombre, fecha, duración y notas; filtros y Progress se actualizan y deshacer restaura todo', async ({ page }, info) => {
  await diary(page); await edit(page); await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('Borrador'); await form(page).getByRole('button', { name: 'Cancelar cambios de la sesión', exact: true }).click(); await expect(page.locator('[data-edit-session]')).toBeFocused(); expect((await stored(page)).sessions[0]).toEqual(original);
  const filters = page.getByRole('form', { name: 'Filtrar diario' }); await filters.getByLabel('Desde', { exact: true }).fill('2026-12-09'); await filters.getByLabel('Hasta', { exact: true }).fill('2026-12-09'); await filters.getByRole('button', { name: 'Aplicar filtros' }).click();
  await edit(page); await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('Piernas corregidas'); await form(page).getByLabel('Fecha realizada', { exact: true }).fill('2026-11-01'); await form(page).getByLabel('Duración registrada en minutos', { exact: true }).fill('35'); await form(page).getByLabel('Notas de la sesión', { exact: true }).fill('Fecha revisada');
  if (process.env.FITFINDER_SESSION_EDIT_CAPTURE) { await mkdir('docs/session-edit', { recursive: true }); await form(page).screenshot({ path: `docs/session-edit/editor-${info.project.name}.png`, animations: 'disabled', style: '.site-header,.skip-link{visibility:hidden!important}' }); }
  await save(page); await expect(form(page)).toBeHidden(); await expect(page.locator('.diary-session')).toHaveCount(0); await expect(page.locator('.ff-progress [data-metric="sessions"]>strong')).toHaveText('0');
  const current = (await stored(page)).sessions[0]; expect(current).toEqual({ ...original, name: 'Piernas corregidas', date: '2026-11-01', minutes: 35, durationSeconds: 2100, notes: 'Fecha revisada' });
  await filters.getByRole('button', { name: 'Limpiar filtros' }).click(); await page.locator('.diary-session summary').click(); await page.getByRole('button', { name: 'Revisar para repetir', exact: true }).click(); await expect(page.locator('.live-replay-preview h3')).toHaveText('Piernas corregidas'); await page.getByRole('button', { name: 'Preparar esta sesión', exact: true }).click(); await expect(page.locator('.live-state')).toHaveText('Preparado');
  await page.goto('/#home'); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click();
  await page.getByRole('button', { name: 'Deshacer cambios de sesión', exact: true }).click(); await expect(page.locator('.diary-session')).toHaveCount(1); await expect(page.locator('.ff-progress [data-metric="sessions"]>strong')).toHaveText('1'); expect((await stored(page)).sessions[0]).toEqual(original);
});

test('conserva segundos y series, retira notas, valida valores y persiste en recarga y copia integral', async ({ page }) => {
  await diary(page); await edit(page); await form(page).getByLabel('Fecha realizada', { exact: true }).fill('2026-12-11'); await save(page); await expect(form(page)).toBeVisible(); expect((await stored(page)).sessions[0]).toEqual(original);
  await form(page).getByLabel('Fecha realizada', { exact: true }).fill('2026-12-08'); await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('   '); await save(page); await expect(form(page)).toBeVisible();
  await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('Registro revisado'); await form(page).getByLabel('Duración registrada en minutos', { exact: true }).fill('0'); await save(page); await expect(form(page)).toBeVisible();
  await form(page).getByLabel('Duración registrada en minutos', { exact: true }).fill('30'); await form(page).getByLabel('Notas de la sesión', { exact: true }).fill(''); await save(page);
  const current = (await stored(page)).sessions[0]; expect(current.durationSeconds).toBe(1812); expect(current.notes).toBeUndefined(); expect(current.items).toEqual(original.items); expect(current.source).toBe(original.source);
  await page.reload(); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await expect(page.locator('.diary-session h3')).toHaveText('Registro revisado');
  await page.goto('/#backups'); const event = page.waitForEvent('download'); await page.locator('#backup-export').click(); const copy = JSON.parse(await readFile((await (await event).path())!, 'utf8')); expect(copy.training.sessions[0]).toEqual(current);
});

test('rechaza un editor obsoleto por otra pestaña y un deshacer posterior a corregir series', async ({ page, context }) => {
  await diary(page); await edit(page); await releaseEditor(page); const other = await context.newPage();
  try {
    await other.goto('/#home'); await other.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await other.locator('[data-edit-session]').click(); await form(other).getByLabel('Nombre de la sesión', { exact: true }).fill('Otra pestaña'); await save(other); await releaseEditor(other); await acquireEditor(page);
    await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('Obsoleto'); await save(page); await expect(page.locator('.session-edit-status')).toContainText('historial guardado cambió'); expect((await stored(page)).sessions[0].name).toBe('Otra pestaña');
  } finally { await other.close(); }
  await page.reload(); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await edit(page); await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('Nueva corrección'); await save(page);
  await page.locator('.diary-session summary').click(); await page.getByRole('button', { name: 'Historial y corrección · Sentadilla', exact: true }).click(); await page.getByRole('button', { name: /Corregir series de Sentadilla/ }).click(); const series = page.getByRole('form', { name: 'Corregir series individuales' }); await series.getByLabel('Repeticiones realizadas', { exact: true }).first().fill('9'); await series.getByRole('button', { name: 'Guardar cambios de series' }).click();
  await page.getByRole('button', { name: 'Deshacer cambios de sesión', exact: true }).click(); await expect(page.locator('.session-edit-status')).toContainText('sesión cambió'); const saved = (await stored(page)).sessions[0]; expect(saved.name).toBe('Nueva corrección'); expect(saved.items[0].setDetails[0].reps).toBe(9);
});

test('cuota bloqueada conserva cambios en memoria, ofrece respaldo accesible y permite deshacer', async ({ page }) => {
  await diary(page); await edit(page); await page.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (key, value) { if (key === 'fitfinder.training.v1') throw new DOMException('quota', 'QuotaExceededError'); return set.call(this, key, value); }; });
  await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('Solo memoria'); await save(page); await expect(page.locator('.session-edit-status')).toContainText('No se pudieron guardar'); await expect(page.locator('.diary-session h3')).toHaveText('Solo memoria'); expect((await stored(page)).sessions[0].name).toBe(original.name);
  await page.locator('.session-diary').getByRole('link', { name: 'Respaldar los cambios de esta visita', exact: true }).click(); const event = page.waitForEvent('download'); await page.locator('#backup-export').click(); const copy = JSON.parse(await readFile((await (await event).path())!, 'utf8')); expect(copy.training.sessions[0].name).toBe('Solo memoria');
  await page.goto('/#home'); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await page.getByRole('button', { name: 'Deshacer cambios de sesión', exact: true }).click(); await expect(page.locator('.diary-session h3')).toHaveText(original.name);
});

test('editor y cancelación disponibles sin red a 320 px con teclado, alto contraste y movimiento reducido', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 800 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' }); await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 });
  await page.context().setOffline(true);
  try {
    await page.reload(); await diary(page); await edit(page); await expect(form(page).getByLabel('Nombre de la sesión', { exact: true })).toBeFocused(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (process.env.FITFINDER_SESSION_EDIT_CAPTURE) { await mkdir('docs/session-edit', { recursive: true }); await form(page).screenshot({ path: `docs/session-edit/contrast-${info.project.name}.png`, animations: 'disabled', style: '.site-header,.skip-link{visibility:hidden!important}' }); }
    await form(page).getByLabel('Nombre de la sesión', { exact: true }).fill('Corregida sin red'); await save(page); await expect(page.locator('.diary-session h3')).toHaveText('Corregida sin red'); await page.getByRole('button', { name: 'Deshacer cambios de sesión', exact: true }).click(); expect((await stored(page)).sessions[0]).toEqual(original);
  } finally { await page.context().setOffline(false); }
});
