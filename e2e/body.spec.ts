import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const body = (page: Page) => page.locator('.body-intelligence');
const modes = (page: Page) => body(page).getByRole('group', { name: 'Modo del mapa muscular', exact: true });
const periods = (page: Page) => body(page).getByRole('group', { name: 'Período de actividad muscular', exact: true });
const groups = (page: Page) => body(page).getByRole('group', { name: 'Grupos de Body Intelligence', exact: true });
const nav = (page: Page) => page.getByRole('navigation', { name: 'Navegación principal' });
const sessions = [
  { id: 'body-1', date: '2026-12-01', name: 'Core anterior', minutes: 20, items: [{ exerciseId: 'ex-18', sets: 2, reps: 20, loadKg: 0 }] },
  { id: 'body-3', date: '2026-12-03', name: 'Piernas inicial', minutes: 30, items: [{ exerciseId: 'ex-01', sets: 3, reps: 8, loadKg: 20 }, { exerciseId: 'ex-18', sets: 2, reps: 20, loadKg: 0 }] },
  { id: 'body-8', date: '2026-12-08', name: 'Piernas reciente', minutes: 35, items: [{ exerciseId: 'ex-01', sets: 4, reps: 6, loadKg: 30 }, { exerciseId: 'ex-08', sets: 2, reps: 10, loadKg: 0 }] },
  { id: 'body-9', date: '2026-12-09', name: 'Glúteos actual', minutes: 25, items: [{ exerciseId: 'ex-05', sets: 3, reps: 10, loadKg: 10 }] },
];
async function open(page: Page, seed = true) {
  if (seed) await page.addInitScript(data => { if (!localStorage.getItem('fitfinder.training.v1')) localStorage.setItem('fitfinder.training.v1', JSON.stringify({ version: 1, preferences: null, sessions: data })); }, sessions);
  await page.goto('/#home'); await expect(body(page).getByRole('heading', { name: 'Tu cuerpo. Tu movimiento.', exact: true })).toBeVisible();
}
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-09T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', route => route.abort()); await page.route('https://fonts.gstatic.com/**', route => route.abort());
});

test('atlas vacío ofrece controles de teclado equivalentes y regiones neutras sin datos ficticios', async ({ page }) => {
  await open(page, false);
  await expect(groups(page).getByRole('button')).toHaveCount(7);
  const chest = body(page).getByRole('group', { name: 'Anatomía frontal', exact: true }).getByRole('button', { name: 'Pecho', exact: true });
  await chest.focus(); await chest.press('Space'); await expect(chest).toBeFocused(); await expect(chest).toHaveAttribute('aria-pressed', 'true');
  await groups(page).getByRole('button', { name: /^Glúteos/ }).press('Enter');
  await expect(body(page).getByRole('group', { name: 'Anatomía posterior', exact: true })).toBeVisible();
  await expect(body(page).getByRole('group', { name: 'Anatomía frontal', exact: true })).toBeHidden();
  await modes(page).getByRole('button', { name: 'Actividad muscular', exact: true }).click();
  await expect(body(page).locator('.body-observation')).toContainText('Aún no hay actividad registrada');
  for (const label of ['7 días', '30 días', '90 días', 'Todo']) { await periods(page).getByRole('button', { name: label, exact: true }).click(); await expect(body(page).locator('.body-range')).toContainText('0 sesiones registradas · 0 series'); }
  await expect(body(page).locator('.muscle-region:not([data-level="0"])')).toHaveCount(0);
});

test('actividad, distribución e intervalo personalizado usan datos reales y conservan unidades', async ({ page }, info) => {
  await open(page);
  await modes(page).getByRole('button', { name: 'Actividad muscular', exact: true }).click();
  await expect(body(page).locator('.body-range')).toContainText('4 sesiones registradas · 16 series');
  await expect(groups(page).getByRole('button', { name: 'Piernas 7 series', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(body(page).locator('.body-stats')).toContainText(/1[.\u00a0]200/);
  await periods(page).getByRole('button', { name: '7 días', exact: true }).click();
  await expect(body(page).locator('.body-range')).toContainText('3 sesiones registradas · 14 series');
  await modes(page).getByRole('button', { name: 'Distribución de entrenamiento', exact: true }).click();
  await expect(groups(page).getByRole('button', { name: 'Piernas 50 %', exact: true })).toBeVisible();
  await expect(body(page).locator('.body-observation')).toContainText('ausencia de registros no indica ausencia real');
  if (process.env.FITFINDER_BODY_CAPTURE) {
    await mkdir('docs/body', { recursive: true });
    await body(page).screenshot({ path: `docs/body/after-${info.project.name}.png`, animations: 'disabled', style: '.site-header { visibility: hidden !important; }' });
    await groups(page).getByRole('button', { name: /^Glúteos/ }).click();
    await body(page).locator('.body-figure').screenshot({ path: `docs/body/back-${info.project.name}.png`, animations: 'disabled', style: '.site-header { visibility: hidden !important; }' });
  }
  await periods(page).getByRole('button', { name: 'Personalizado', exact: true }).click();
  await expect(body(page).locator('.body-warning')).toHaveText('');
  await body(page).getByLabel('Desde', { exact: true }).fill('2026-12-08'); await body(page).getByLabel('Hasta', { exact: true }).fill('2026-12-08');
  await body(page).getByRole('button', { name: 'Aplicar intervalo', exact: true }).click();
  await expect(body(page).locator('.body-range')).toContainText('1 sesión registrada · 6 series');
  await body(page).getByLabel('Desde', { exact: true }).fill('2026-12-09'); await body(page).getByRole('button', { name: 'Aplicar intervalo', exact: true }).click();
  await expect(body(page).locator('.body-warning')).toContainText('intervalo válido');
  if (process.env.FITFINDER_BODY_CAPTURE) {
    await nav(page).getByRole('link', { name: 'Explorar', exact: true }).click();
    await page.locator('.muscle-map > summary').click();
    await page.locator('.muscle-map').screenshot({ path: `docs/body/after-catalog-${info.project.name}.png`, animations: 'disabled', style: '.site-header { visibility: hidden !important; }' });
  }
});

test('región conecta biblioteca, detalle con foco, asistente y constructor sin guardar automáticamente', async ({ page }) => {
  await open(page);
  const detail = body(page).getByRole('button', { name: 'Ver ejercicio: Sentadilla', exact: true }); await detail.click();
  const dialog = page.getByRole('dialog', { name: 'Sentadilla', exact: true });
  await dialog.getByRole('button', { name: 'Guardar en favoritos: Sentadilla', exact: true }).click(); await page.keyboard.press('Escape');
  await expect(body(page).getByRole('button', { name: 'Ver ejercicio: Sentadilla', exact: true })).toBeFocused();
  await body(page).getByRole('combobox', { name: 'Equipamiento para explorar', exact: true }).selectOption('Mancuernas');
  await expect(body(page).getByRole('button', { name: 'Ver ejercicio: Peso muerto rumano', exact: true })).toBeVisible();
  await body(page).getByRole('button', { name: 'Ver en biblioteca ↗', exact: true }).click();
  await expect(page).toHaveURL(/#catalog$/); await expect(page.locator('#equipment')).toHaveValue('Mancuernas'); await expect(page.locator('#muscle')).toHaveValue('Piernas');
  await nav(page).getByRole('link', { name: 'Mi espacio', exact: true }).click();
  await body(page).getByRole('button', { name: 'Buscar con el asistente ↗', exact: true }).click();
  await expect(page).toHaveURL(/#assistant$/); await expect(page.locator('.assistant-search select[name="muscle"]')).toHaveValue('Piernas');
  await expect(page.locator('.assistant-results')).toContainText('Peso muerto rumano');
  await nav(page).getByRole('link', { name: 'Mi espacio', exact: true }).click();
  await body(page).getByRole('button', { name: 'Organizar Peso muerto rumano en mis grupos', exact: true }).click();
  await expect(page).toHaveURL(/#routines$/); await expect(page.locator('.routine-palette-selection')).toHaveText('Seleccionado: Peso muerto rumano');
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('historial, corrección, deshacer y Progress mantienen el contexto y persisten', async ({ page }) => {
  await open(page); await modes(page).getByRole('button', { name: 'Actividad muscular', exact: true }).click();
  await body(page).getByRole('button', { name: 'Ver historial de Sentadilla', exact: true }).click();
  const history = page.locator('.hub-progress'); await expect(history.getByRole('combobox')).toHaveValue('ex-01');
  await history.getByRole('button', { name: 'Corregir Sentadilla, 8 de diciembre de 2026, Piernas reciente', exact: true }).click();
  const form = history.getByRole('form', { name: 'Corregir registro', exact: true }); await form.getByLabel('Series registradas', { exact: true }).fill('5');
  await form.getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  await expect(groups(page).getByRole('button', { name: 'Piernas 8 series', exact: true })).toBeVisible();
  await history.getByRole('button', { name: /Deshacer última corrección/ }).click();
  await expect(groups(page).getByRole('button', { name: 'Piernas 7 series', exact: true })).toBeVisible();
  await page.locator('.ff-progress').getByRole('button', { name: 'Ver mapa muscular ↗', exact: true }).click(); await expect(page.locator('#body-title')).toBeFocused();
  await body(page).getByRole('button', { name: 'Ver Progress ↓', exact: true }).click(); await expect(page.locator('.ff-progress h2').first()).toBeFocused();
  await page.reload(); await modes(page).getByRole('button', { name: 'Actividad muscular', exact: true }).click();
  await expect(body(page).locator('.body-range')).toContainText('4 sesiones registradas · 16 series');
});

test('mapa y controles caben desde 320 px, tablet y escritorio y respetan alto contraste', async ({ page }, info) => {
  await open(page); await modes(page).getByRole('button', { name: 'Actividad muscular', exact: true }).click();
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(groups(page).getByRole('button', { name: /^Hombros/ })).toBeVisible();
    expect(await body(page).locator('.body-equipment').evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    if (width === 768 && process.env.FITFINDER_BODY_CAPTURE && info.project.name === 'chromium-desktop') await body(page).screenshot({ path: 'docs/body/after-tablet.png', animations: 'disabled', style: '.site-header { visibility: hidden !important; }' });
  }
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  const control = groups(page).getByRole('button', { name: /^Glúteos/ }); await control.focus(); await control.press('Enter'); await expect(control).toBeFocused();
  await expect(body(page).getByRole('group', { name: 'Anatomía posterior', exact: true })).toBeVisible();
  await expect(body(page).getByRole('button', { name: 'Glúteos: 3 series', exact: true })).toHaveAttribute('aria-pressed', 'true');
});
