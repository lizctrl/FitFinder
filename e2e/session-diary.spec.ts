import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const key = 'fitfinder.training.v1';
const sample = (id: number) => ({ id: `diary-${id}`, name: `Sesión ${id}`, date: id === 0 ? '2026-12-08' : '2026-12-09', minutes: 30, durationSeconds: 1812, notes: 'Sensaciones de la sesión', items: [{ exerciseId: 'ex-01', sets: 3, reps: 10, loadKg: 20.25, notes: 'Nota del ejercicio', setDetails: [{ reps: 10, loadKg: 5, kind: 'warmup', note: '<b>Nota literal</b>' }, { reps: 8, loadKg: 20.25, kind: 'work', rpe: 8, rir: 2 }, { reps: 10, loadKg: 15.5, kind: 'work' }] }] });
async function seed(page: Page, count = 26) { await page.addInitScript(({ key, sessions }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions })); }, { key, sessions: Array.from({ length: count }, (_, id) => sample(id)) }); }
async function open(page: Page) { await page.goto('/#home'); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await expect(page.locator('.diary-filters')).toBeVisible(); }
async function filter(page: Page, value: string) { await page.getByLabel('Buscar en el diario').fill(value); await page.getByRole('button', { name: 'Aplicar filtros', exact: true }).click(); }
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z')); await page.route('https://fonts.googleapis.com/**', r => r.abort()); await page.route('https://fonts.gstatic.com/**', r => r.abort()); });

test('busca y pagina sesiones completas, muestra desglose real y revisa exactamente la sesión elegida para repetir', async ({ page }, info) => {
  await seed(page); await open(page); await expect(page.locator('.diary-session')).toHaveCount(10); await expect(page.locator('.diary-exercise')).toHaveCount(0);
  await page.locator('.diary-pagination').getByRole('button', { name: 'Sesiones anteriores', exact: true }).click(); await expect(page.locator('.diary-status')).toContainText('11–20 de 26');
  await filter(page, 'Sesión 25'); await expect(page.locator('.diary-session')).toHaveCount(1); await page.getByText('Ver sesión · Sesión 25', { exact: true }).click();
  const card = page.locator('.diary-session'); await expect(card).toContainText('367 kg·rep'); await expect(card).toContainText('30 min 12 s activos'); await expect(card).toContainText('RPE 8 · RIR 2'); await expect(card).toContainText('<b>Nota literal</b>'); expect(await card.locator('b').count()).toBe(0);
  const before = await page.evaluate(key => localStorage.getItem(key), key); expect(await page.evaluate(() => localStorage.getItem('fitfinder.live.v1'))).toBeNull();
  if (process.env.FITFINDER_DIARY_CAPTURE) { await mkdir('docs/diary', { recursive: true }); await card.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' })); if (info.project.name === 'webkit-mobile') await card.locator('.diary-exercise').screenshot({ path: `docs/diary/detail-${info.project.name}.png`, animations: 'disabled' }); else await page.screenshot({ path: `docs/diary/detail-${info.project.name}.png`, animations: 'disabled' }); }
  await card.getByRole('button', { name: 'Revisar para repetir', exact: true }).click(); await expect(page).toHaveURL(/#live-workout$/); await expect(page.getByLabel('Sesión anterior')).toHaveValue('diary-25'); await expect(page.locator('.live-replay-preview h3')).toHaveText('Sesión 25'); expect(await page.evaluate(() => localStorage.getItem('fitfinder.live.v1'))).toBeNull(); expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(before);
});

test('fechas inclusivas llevan al registro exacto para corregir y deshacer, actualizando también el diario', async ({ page }) => {
  await seed(page); await open(page); await page.locator('.diary-filters').getByLabel('Desde', { exact: true }).fill('2026-12-09'); await page.locator('.diary-filters').getByLabel('Hasta', { exact: true }).fill('2026-12-08'); await page.getByRole('button', { name: 'Aplicar filtros', exact: true }).click(); expect(await page.locator('.diary-filters').getByLabel('Hasta', { exact: true }).evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
  await page.locator('.diary-filters').getByLabel('Desde', { exact: true }).fill('2026-12-08'); await page.getByRole('button', { name: 'Aplicar filtros', exact: true }).click(); await expect(page.locator('.diary-session')).toHaveCount(1); const card = page.locator('.diary-session'); await card.locator('summary').click(); await card.getByRole('button', { name: 'Historial y corrección · Sentadilla', exact: true }).click();
  const trigger = page.getByRole('button', { name: /Corregir series de Sentadilla,.*Sesión 0$/ }); await expect(trigger).toBeFocused(); await trigger.click();
  const editor = page.getByRole('form', { name: 'Corregir series individuales' }); const inputs = editor.getByLabel('Repeticiones realizadas', { exact: true }); await inputs.nth(1).fill('6'); await editor.getByLabel('Carga realizada', { exact: true }).nth(1).fill('30'); await editor.getByRole('button', { name: 'Guardar cambios de series', exact: true }).click();
  await expect(card).toContainText('385 kg·rep'); await page.getByRole('button', { name: /Deshacer última corrección de Sentadilla/ }).click(); await expect(card).toContainText('367 kg·rep');
  await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await page.getByRole('button', { name: 'Limpiar filtros', exact: true }).click(); await filter(page, 'inexistente'); await expect(page.locator('.diary-status')).toContainText('No hay sesiones con estos filtros');
});

test('protege el entrenamiento activo al revisar otra sesión desde el diario', async ({ page }) => {
  await seed(page, 2); await open(page); await filter(page, 'Sesión 1'); await page.getByText('Ver sesión · Sesión 1', { exact: true }).click(); await page.getByRole('button', { name: 'Revisar para repetir', exact: true }).click(); await page.getByRole('button', { name: 'Preparar esta sesión', exact: true }).click();
  const original = await page.evaluate(() => localStorage.getItem('fitfinder.live.v1')); await open(page); await filter(page, 'Sesión 0'); await page.getByText('Ver sesión · Sesión 0', { exact: true }).click(); await page.getByRole('button', { name: 'Revisar para repetir', exact: true }).click(); await expect(page.locator('.live-feedback')).toContainText('actual está protegido'); expect(await page.evaluate(() => localStorage.getItem('fitfinder.live.v1'))).toBe(original);
});

test('vacío real y mil sesiones a 320 px; diario diferido abre sin red, con teclado y alto contraste', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 800 }); await open(page); await expect(page.locator('.diary-status')).toContainText('primer entrenamiento');
  const sessions = Array.from({ length: 1000 }, (_, id) => sample(id)); await page.evaluate(({ key, sessions }) => localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions })), { key, sessions });
  await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 }); await page.context().setOffline(true);
  try {
    await page.reload(); await page.goto('/#home'); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' }); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await expect(page.locator('.diary-session')).toHaveCount(10); await expect(page.locator('.diary-exercise')).toHaveCount(0); await expect(page.locator('.diary-status')).toContainText('de 1000'); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const search = page.getByLabel('Buscar en el diario'); await search.focus(); await expect(search).toBeFocused(); await filter(page, 'Sesión 999'); await page.getByText('Ver sesión · Sesión 999', { exact: true }).click(); await expect(page.locator('.diary-session')).toContainText('367 kg·rep');
    if (process.env.FITFINDER_DIARY_CAPTURE) { await mkdir('docs/diary', { recursive: true }); await page.locator('.diary-session').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' })); await page.locator('.diary-exercise').screenshot({ path: `docs/diary/contrast-${info.project.name}.png`, animations: 'disabled' }); }
  } finally { await page.context().setOffline(false); }
});
