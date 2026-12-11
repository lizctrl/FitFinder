import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const key = 'fitfinder.training.v1';
const a = { id: 'compare-a', name: 'Piernas A', date: '2026-12-09', minutes: 30, items: [{ exerciseId: 'ex-01', sets: 3, reps: 10, loadKg: 20.25, setDetails: [{ reps: 10, loadKg: 5, kind: 'warmup' }, { reps: 8, loadKg: 20.25, kind: 'work' }, { reps: 10, loadKg: 15.5, kind: 'work' }] }] };
const b = { id: 'compare-b', name: 'Piernas B', date: '2026-12-09', minutes: 40, items: [{ exerciseId: 'ex-01', sets: 2, reps: 12, loadKg: 25, setDetails: [{ reps: 12, loadKg: 20, kind: 'work' }, { reps: 10, loadKg: 25, kind: 'work' }] }, { exerciseId: 'ex-18', sets: 1, reps: 30, loadKg: 0 }] };
const panel = (page: Page) => page.locator('.session-compare');
const totals = (page: Page) => panel(page).getByRole('table', { name: 'Totales de las dos sesiones' });
const cells = (page: Page, label: string) => totals(page).getByRole('row').filter({ hasText: label }).getByRole('cell');
async function seed(page: Page, sessions: object[] = [a, b]) { await page.addInitScript(({ key, sessions }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions })); }, { key, sessions }); }
async function open(page: Page, name = a.name) { await page.goto('/#home'); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await page.getByText(`Ver sesión · ${name}`, { exact: true }).click(); await page.locator('.diary-session').filter({ has: page.getByRole('heading', { name, exact: true }) }).getByRole('button', { name: 'Comparar con otra sesión', exact: true }).click(); await expect(panel(page)).toBeVisible(); }
async function compare(page: Page, id = b.id) { await panel(page).getByRole('combobox', { name: 'Sesión B', exact: true }).selectOption(id); await panel(page).getByRole('button', { name: 'Comparar sesiones', exact: true }).click(); await expect(totals(page)).toBeVisible(); }
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z')); await page.route('https://fonts.googleapis.com/**', r => r.abort()); await page.route('https://fonts.gstatic.com/**', r => r.abort()); });

test('compara B menos A sin escribir datos, distingue ejercicios ausentes y devuelve el foco al cerrar', async ({ page }, info) => {
  await seed(page); await open(page); await expect(totals(page)).toHaveCount(0); expect(await panel(page).getByRole('combobox', { name: 'Sesión B', exact: true }).locator('option[value="compare-a"]').count()).toBe(0);
  const raw = await page.evaluate(key => localStorage.getItem(key), key); await compare(page); await expect(cells(page, 'Volumen (kg·rep)')).toHaveText(['367', '490', '+123']); await expect(cells(page, 'Minutos registrados')).toHaveText(['30', '40', '+10']);
  await panel(page).getByText('Sentadilla · En ambas sesiones', { exact: true }).click(); const exercise = panel(page).getByRole('table', { name: 'Comparación de Sentadilla' }); await expect(exercise.getByRole('row').filter({ hasText: 'Carga máxima registrada' }).getByRole('cell')).toHaveText(['20,25', '25', '+4,75']);
  await panel(page).getByText('Plancha · Solo en B', { exact: true }).click(); await expect(panel(page)).toContainText('La ausencia no se considera cero'); const missing = panel(page).getByRole('table', { name: 'Comparación de Plancha' }); await expect(missing.getByRole('row').filter({ hasText: 'Volumen (kg·rep)' }).getByRole('cell')).toHaveText(['—', '0', '—']);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(raw); expect(await page.evaluate(() => localStorage.getItem('fitfinder.live.v1'))).toBeNull();
  if (process.env.FITFINDER_COMPARE_CAPTURE) { await mkdir('docs/comparison', { recursive: true }); await panel(page).screenshot({ path: `docs/comparison/report-${info.project.name}.png`, animations: 'disabled', style: '.site-header,.skip-link{visibility:hidden!important}' }); }
  await panel(page).getByRole('button', { name: 'Cerrar comparación', exact: true }).click(); await expect(panel(page)).toBeHidden(); await expect(page.locator('[data-compare-session="compare-a"]')).toBeFocused();
});

test('corregir series y datos generales y deshacer actualizan la comparación abierta', async ({ page }) => {
  await seed(page); await open(page); await compare(page);
  await page.locator('[data-session="compare-a"]').getByRole('button', { name: 'Historial y corrección · Sentadilla', exact: true }).click(); await page.getByRole('button', { name: /Corregir series de Sentadilla,.*Piernas A$/ }).click();
  const editor = page.getByRole('form', { name: 'Corregir series individuales' }); await editor.getByLabel('Repeticiones realizadas', { exact: true }).nth(1).fill('6'); await editor.getByLabel('Carga realizada', { exact: true }).nth(1).fill('30'); await editor.getByRole('button', { name: 'Guardar cambios de series', exact: true }).click(); await expect(cells(page, 'Volumen (kg·rep)')).toHaveText(['385', '490', '+105']);
  await page.getByRole('button', { name: /Deshacer última corrección de Sentadilla/ }).click(); await expect(cells(page, 'Volumen (kg·rep)')).toHaveText(['367', '490', '+123']);
  await page.locator('[data-edit-session="compare-a"]').click(); const metadata = page.getByRole('form', { name: 'Corregir datos de la sesión', exact: true }); await metadata.getByLabel('Nombre de la sesión', { exact: true }).fill('Piernas revisadas'); await metadata.getByLabel('Duración registrada en minutos', { exact: true }).fill('35'); await metadata.getByRole('button', { name: 'Guardar datos de la sesión', exact: true }).click(); await expect(panel(page).getByRole('heading', { name: 'Piernas revisadas', exact: true })).toBeVisible(); await expect(cells(page, 'Minutos registrados')).toHaveText(['35', '40', '+5']);
  await page.getByRole('button', { name: 'Deshacer cambios de sesión', exact: true }).click(); await expect(cells(page, 'Minutos registrados')).toHaveText(['30', '40', '+10']); await expect(panel(page).getByRole('heading', { name: 'Piernas A', exact: true })).toBeVisible();
});

test('una sesión sola no genera resultados y dos sesiones con carga cero no inventan volumen', async ({ page }) => {
  await seed(page, [a]); await open(page); await expect(panel(page)).toContainText('Necesitas dos sesiones'); await expect(panel(page).getByRole('button', { name: 'Comparar sesiones', exact: true })).toBeDisabled(); await expect(totals(page)).toHaveCount(0);
  const first = { ...a, items: [{ exerciseId: 'ex-01', sets: 1, reps: 10, loadKg: 0 }] }, second = { ...b, items: [{ exerciseId: 'ex-01', sets: 1, reps: 12, loadKg: 0 }] };
  await page.evaluate(({ key, sessions }) => localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions })), { key, sessions: [first, second] }); await page.reload(); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await page.getByText(`Ver sesión · ${a.name}`, { exact: true }).click(); await page.locator('[data-compare-session="compare-a"]').click(); await compare(page); await expect(cells(page, 'Volumen (kg·rep)')).toHaveText(['0', '0', '0']); expect(await panel(page).locator('.session-compare-bar span').evaluateAll(els => els.map(el => (el as HTMLElement).style.width))).toEqual(['0%', '0%']);
});

test('busca entre mil sesiones sin red, pagina veinte opciones y conserva teclado y alto contraste a 320 px', async ({ page }, info) => {
  const sessions = Array.from({ length: 1000 }, (_, i) => ({ ...a, id: `compare-${i}`, name: `Sesión ${i}` })); await seed(page, sessions); await page.setViewportSize({ width: 320, height: 800 }); await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 });
  await page.context().setOffline(true);
  try {
    await page.reload(); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' }); await open(page, 'Sesión 0'); await expect(panel(page).getByRole('combobox', { name: 'Sesión B', exact: true }).locator('option')).toHaveCount(21);
    await panel(page).getByRole('button', { name: 'Opciones anteriores', exact: true }).click(); await expect(panel(page)).toContainText('21–40 de 999');
    await panel(page).getByLabel('Buscar sesión B').fill('inexistente'); await expect(panel(page)).toContainText('No hay otra sesión'); await expect(panel(page).getByRole('button', { name: 'Comparar sesiones', exact: true })).toBeDisabled(); await panel(page).getByLabel('Buscar sesión B').fill('Sesión 999'); await compare(page, 'compare-999');
    const region = panel(page).getByRole('region', { name: 'Totales de las dos sesiones', exact: true }); await region.focus(); await expect(region).toBeFocused(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await expect(cells(page, 'Volumen (kg·rep)')).toHaveText(['367', '367', '0']);
    if (process.env.FITFINDER_COMPARE_CAPTURE) { await mkdir('docs/comparison', { recursive: true }); await panel(page).locator('.session-compare-pair').screenshot({ path: `docs/comparison/contrast-${info.project.name}.png`, animations: 'disabled', style: '.site-header,.skip-link{visibility:hidden!important}' }); }
  } finally { await page.context().setOffline(false); }
});
