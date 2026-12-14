import { test, expect, type Page, type Locator } from '@playwright/test';
import type { Session } from '../src/types/training';

test.use({ timezoneId: 'America/Costa_Rica' });

const progress = (page: Page) => page.locator('.ff-progress');
const card = (page: Page, name: string) => progress(page).locator('.ff-progress-card').filter({ has: page.getByRole('heading', { name, exact: true }) });
const periods = (page: Page) => progress(page).getByRole('group', { name: 'Período de progreso', exact: true });
const session = (date: string, name: string, sets: number, reps: number, loadKg: number): Session => ({
  id: `progress-${date}`, date, name, minutes: 20, items: [{ exerciseId: 'ex-01', sets, reps, loadKg }],
});
const fixture = (): Session[] => {
  const values = [
    session('2026-10-01', 'Base octubre', 2, 10, 40),
    session('2026-11-01', 'Base noviembre', 3, 10, 50),
    session('2026-11-15', 'Empate noviembre', 3, 10, 50),
    session('2026-12-03', 'Progreso 03', 3, 8, 60),
    session('2026-12-08', 'Empate diciembre', 4, 6, 60),
    session('2026-12-09', 'Progreso 09', 2, 10, 55),
  ];
  values[5].items.push({ exerciseId: 'ex-18', sets: 3, reps: 20, loadKg: 0 });
  return values;
};
async function openHome(page: Page) {
  await page.goto('/#home');
  await expect(progress(page).getByRole('heading', { name: /Tu esfuerzo,/ })).toBeVisible();
}
async function importSessions(page: Page, sessions: Session[] = fixture()) {
  await page.locator('summary').filter({ hasText: 'Privacidad y datos de entrenamiento' }).click();
  await page.locator('.hub-import').setInputFiles({ name: 'progress-qa.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 1, preferences: null, sessions })) });
  await page.getByRole('button', { name: 'Añadir perfil y sesiones', exact: true }).click();
  await expect(progress(page).locator('[data-metric="sessions"] > strong')).not.toHaveText('0');
}
async function metric(page: Page, key: string, expected: number) {
  await expect.poll(async () => Number((await progress(page).locator(`[data-metric="${key}"] > strong`).innerText()).replace(/\./g, '').replace(',', '.'))).toBe(expected);
}
async function dataRows(container: Locator, name: string, expected: number) {
  await container.locator('summary').filter({ hasText: `Ver datos de ${name}` }).click();
  await expect(container.getByRole('table', { name, exact: true }).locator('tbody tr')).toHaveCount(expected);
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-09T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.route('https://fonts.gstatic.com/**', route => route.abort());
});

test('Progress vacío mantiene ceros reales en todos los períodos y no dibuja gráficos ficticios', async ({ page }) => {
  await openHome(page);
  for (const label of ['7 días', '30 días', '90 días', 'Todo']) {
    const control = periods(page).getByRole('button', { name: label, exact: true });
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', 'true');
    await expect(periods(page).locator('[aria-pressed="true"]')).toHaveCount(1);
    for (const key of ['sessions', 'activeDays', 'sets', 'volumeKg']) await metric(page, key, 0);
    await expect(progress(page).getByRole('heading', { name: 'Un nuevo punto de partida', exact: true })).toBeVisible();
    await expect(progress(page).locator('.ff-progress-chart svg')).toHaveCount(0);
    await expect(progress(page).getByRole('slider')).toHaveCount(0);
  }
});

test('Progress filtra cifras, preserva la base de récords y ofrece gráficos explorables con teclado', async ({ page }) => {
  await openHome(page); await importSessions(page);
  await metric(page, 'sessions', 4); await metric(page, 'activeDays', 4); await metric(page, 'sets', 15); await metric(page, 'volumeKg', 5480);
  await progress(page).getByRole('combobox', { name: 'Ejercicio de progreso', exact: true }).selectOption({ label: 'Sentadilla' });
  const comparison = card(page, 'Tu ritmo, frente a ti');
  const comparisonSelect = comparison.getByRole('combobox', { name: 'Métrica de comparación', exact: true });
  await comparisonSelect.selectOption({ label: 'Volumen con carga (kg·rep)' });
  await expect(comparisonSelect).toBeFocused();
  await dataRows(comparison, 'comparación de períodos', 2);
  const comparisonTable=comparison.getByRole('table',{name:'comparación de períodos',exact:true});
  const volumeColumn=(await comparisonTable.getByRole('columnheader').allTextContents()).indexOf('Volumen (kg·rep)');
  expect(volumeColumn).toBeGreaterThanOrEqual(0);
  await expect(comparisonTable.locator('tbody tr').first().locator('th,td').nth(volumeColumn)).toHaveText(/1[.\u00a0]?500/);
  await progress(page).locator('summary').filter({ hasText: 'Cómo leemos tus datos' }).click();
  await expect(progress(page).locator('.ff-progress-methodology')).toContainText('158 repeticiones acumuladas');
  const records = card(page, 'Marcas que cuentan');
  await expect(records).toContainText('Máxima carga anterior al período: 50 kg.');
  await dataRows(records, 'marcas personales de carga', 1);
  await expect(records.getByRole('table', { name: 'marcas personales de carga', exact: true })).toContainText('3 de diciembre de 2026');
  const load = card(page, 'Tu carga, en el tiempo');
  const slider = load.getByRole('slider', { name: 'Explorar carga por ejercicio', exact: true });
  await slider.focus(); await slider.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext', /15 de noviembre de 2026 · 50 kg/);
  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', /3 de diciembre de 2026 · 60 kg/);
  await dataRows(load, 'carga por ejercicio', 4);
  const volume = card(page, 'El trabajo se acumula');
  await volume.getByRole('button', { name: /^Semana del 7 de diciembre de 2026: 2[.\u00a0]?540 kg·rep$/ }).press('Enter');
  await expect(volume.getByRole('status')).toContainText('2 entrenamientos dentro del período.');
  await dataRows(volume, 'volumen semanal visible', 5);
  const muscles = card(page, 'Dónde pones tu energía');
  const legs = muscles.getByRole('button', { name: 'Piernas: 12 series', exact: true });
  await legs.press('Enter');
  await expect(legs).toHaveAttribute('aria-pressed', 'true');
  await expect(muscles.getByRole('status')).toHaveText('Piernas: 12 series · 80 % de las series registradas.');
  const activity = card(page, 'La constancia deja huella');
  const heatmap = activity.getByRole('group', { name: 'Calendario de actividad', exact: true });
  await expect(heatmap.locator('button[tabindex="0"]')).toHaveCount(1);
  const today = heatmap.getByRole('button', { name: '9 de diciembre de 2026: 1 entrenamiento', exact: true });
  await today.focus(); await today.press('ArrowUp');
  await expect(heatmap.getByRole('button', { name: '8 de diciembre de 2026: 1 entrenamiento', exact: true })).toBeFocused();
  await activity.getByLabel('Consultar día de actividad', { exact: true }).fill('2026-12-03');
  await expect(heatmap.getByRole('button', { name: '3 de diciembre de 2026: 1 entrenamiento', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(activity.getByRole('status')).toContainText('3 de diciembre de 2026 · 1 entrenamiento · 3 series');
  await periods(page).getByRole('button', { name: '7 días', exact: true }).click();
  await metric(page, 'sessions', 3); await metric(page, 'sets', 12); await metric(page, 'volumeKg', 3980);
  await periods(page).getByRole('button', { name: '90 días', exact: true }).click();
  await metric(page, 'sessions', 6); await metric(page, 'sets', 20); await metric(page, 'volumeKg', 7780);
  await periods(page).getByRole('button', { name: 'Todo', exact: true }).click();
  await metric(page, 'sessions', 6); await metric(page, 'volumeKg', 7780);
  await expect(card(page, 'Tu ritmo, frente a ti')).toContainText('Elige 7, 30 o 90 días para comparar');
  await dataRows(card(page, 'Marcas que cuentan'), 'marcas personales de carga', 3);
});

test('corregir y deshacer recalcula volumen y marcas sin duplicar entrenamientos, y persiste al recargar', async ({ page }) => {
  await openHome(page); await importSessions(page);
  await progress(page).getByRole('combobox', { name: 'Ejercicio de progreso', exact: true }).selectOption({ label: 'Sentadilla' });
  await progress(page).getByRole('button', { name: 'Ver historial y corregir ↗', exact: true }).click();
  const history = page.locator('.hub-progress');
  await expect(history.getByRole('combobox', { name: 'Ejercicio del historial', exact: true })).toBeFocused();
  const correct = history.getByRole('button', { name: 'Corregir Sentadilla, 3 de diciembre de 2026, Progreso 03', exact: true });
  const form = history.getByRole('form', { name: 'Corregir registro', exact: true });
  await correct.click();
  await form.getByLabel('Carga registrada en kg', { exact: true }).fill('80');
  await form.getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  await expect(history.locator('.hub-history-correction-status')).toHaveText('Registro corregido.');
  await metric(page, 'volumeKg', 5960); await metric(page, 'sessions', 4); await metric(page, 'sets', 15);
  await expect(card(page, 'Marcas que cuentan').getByRole('status')).toContainText('80 kg');
  await history.getByRole('button', { name: /Deshacer última corrección/ }).click();
  await expect(history.locator('.hub-history-correction-status')).toHaveText('Última corrección deshecha.');
  await metric(page, 'volumeKg', 5480);
  await expect(card(page, 'Marcas que cuentan').getByRole('status')).toContainText('60 kg');
  await correct.click();
  await form.getByLabel('Carga registrada en kg', { exact: true }).fill('70');
  await form.getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  await metric(page, 'volumeKg', 5720);
  await page.reload();
  await metric(page, 'volumeKg', 5720); await metric(page, 'sessions', 4);
  await progress(page).getByRole('combobox', { name: 'Ejercicio de progreso', exact: true }).selectOption({ label: 'Sentadilla' });
  await expect(card(page, 'Marcas que cuentan').getByRole('status')).toContainText('70 kg');
});

test('Progress poblado a 320 px contiene los gráficos, tablas y calendario sin desbordar la página', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await openHome(page); await importSessions(page);
  await metric(page, 'volumeKg', 5480);
  await progress(page).getByRole('combobox', { name: 'Ejercicio de progreso', exact: true }).selectOption({ label: 'Sentadilla' });
  await periods(page).getByRole('button', { name: '90 días', exact: true }).click();
  const load = card(page, 'Tu carga, en el tiempo');
  await dataRows(load, 'carga por ejercicio', 6);
  await expect(load.getByRole('region', { name: 'carga por ejercicio', exact: true })).toBeVisible();
  await expect(progress(page).getByRole('region', { name: 'Calendario de actividad desplazable', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await info.attach('progress-320-overview', { body: await progress(page).locator('.ff-progress-header').screenshot(), contentType: 'image/png' });
  await info.attach('progress-320-load', { body: await load.screenshot(), contentType: 'image/png' });
});
