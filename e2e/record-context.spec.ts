import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-09T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.route('https://fonts.gstatic.com/**', route => route.abort());
  // Disposable storage in a fresh browser context, never personal/production data.
  await page.addInitScript(() => {
    if (localStorage.getItem('fitfinder.training.v1')) return;
    localStorage.setItem('fitfinder.routines.v1', JSON.stringify([{ id: 'qa-context', name: 'Piernas QA', items: [{ exerciseId: 'ex-01', sets: 3, reps: 12 }, { exerciseId: 'ex-02', sets: 2, reps: 10 }] }]));
    localStorage.setItem('fitfinder.training.v1', JSON.stringify({ version: 1, preferences: null, sessions: [
      { id: 'qa-old', date: '2026-12-01', name: 'Anterior', minutes: 25, items: [{ exerciseId: 'ex-01', sets: 2, reps: 8, loadKg: 20 }] },
      { id: 'qa-latest', date: '2026-12-08', name: 'Última', minutes: 35, items: [{ exerciseId: 'ex-01', sets: 4, reps: 6, loadKg: 30.25 }] },
    ] }));
  });
});

test('copia y deshace valores sin registrar ni cambiar el plan; guarda solo al confirmar', async ({ page }, info) => {
  await page.goto('/#home');
  await page.locator('summary').filter({ hasText: 'Registrar entrenamiento realizado' }).click();
  const form = page.locator('.hub-log');
  await form.getByRole('combobox', { name: 'Sesión guardada', exact: true }).selectOption({ label: 'Piernas QA' });
  const row = form.getByRole('group', { name: 'Sentadilla', exact: true });
  const copy = row.getByRole('button', { name: 'Usar últimos valores de Sentadilla', exact: true });
  const reps = row.getByLabel('Repeticiones realizadas', { exact: true });
  await reps.fill('9');
  await copy.press('Enter');
  await expect(row.getByLabel('Series realizadas', { exact: true })).toHaveValue('4');
  await expect(reps).toHaveValue('6');
  await expect(row.getByLabel('Carga en kg', { exact: true })).toHaveValue('30.25');
  await expect(row.getByRole('checkbox')).not.toBeChecked();
  if (process.env.FITFINDER_CAPTURE) {
    await mkdir('docs/progress', { recursive: true });
    await row.screenshot({ path: `docs/progress/record-context-${info.project.name}.png` });
  }
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.training.v1')!).sessions.length)).toBe(2);
  await row.getByRole('button', { name: 'Deshacer copia de Sentadilla', exact: true }).click();
  await expect(copy).toBeFocused(); await expect(reps).toHaveValue('9');
  await expect(row.getByLabel('Carga en kg', { exact: true })).toHaveValue('0');
  await form.getByLabel('Fecha', { exact: true }).fill('2026-12-08');
  await copy.click(); await expect(row.getByLabel('Carga en kg', { exact: true })).toHaveValue('20');
  await form.getByLabel('Fecha', { exact: true }).fill('2026-12-09');
  await copy.click();
  await row.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Confirmar registro', exact: true }).click();
  await expect(form.locator('.hub-log-status')).toHaveText('Entrenamiento registrado.');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.training.v1')!).sessions.at(-1));
  await page.reload();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.training.v1')!).sessions.length)).toBe(3);
  expect(saved.items).toEqual([{ exerciseId: 'ex-01', sets: 4, reps: 6, loadKg: 30.25 }]);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.routines.v1')!)[0].items[0].reps)).toBe(12);
});

test('muestra ausencia de referencias, conserva borradores al refrescar y cabe en móvil', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('summary').filter({ hasText: 'Registrar entrenamiento realizado' }).click();
  const form = page.locator('.hub-log');
  await form.getByRole('combobox', { name: 'Sesión guardada', exact: true }).selectOption({ label: 'Piernas QA' });
  const rows = form.locator('[data-exercise-id]');
  await expect(rows.nth(1).locator('.hub-record-reference')).toContainText('Sin registros anteriores');
  await expect(rows.nth(1).getByRole('button', { name: /Usar últimos/ })).toBeDisabled();
  await rows.first().getByLabel('Carga en kg', { exact: true }).fill('25');
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Explorar' }).click();
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Mi espacio', exact: true }).click();
  await expect(rows.first().getByLabel('Carga en kg', { exact: true })).toHaveValue('25');
  await page.setViewportSize({ width: 320, height: 900 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});


test('la referencia se actualiza al corregir y deshacer sin sobrescribir el borrador', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('summary').filter({ hasText: 'Registrar entrenamiento realizado' }).click();
  const log = page.locator('.hub-log');
  await log.getByRole('combobox', { name: 'Sesión guardada', exact: true }).selectOption({ label: 'Piernas QA' });
  const row = log.getByRole('group', { name: 'Sentadilla', exact: true });
  await row.getByLabel('Carga en kg', { exact: true }).fill('25');
  const history = page.locator('.hub-progress');
  await history.getByRole('button', { name: 'Corregir Sentadilla, 8 de diciembre de 2026, Última', exact: true }).click();
  const correction = history.getByRole('form', { name: 'Corregir registro', exact: true });
  await correction.getByLabel('Carga registrada en kg', { exact: true }).fill('35');
  await correction.getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  await expect(row.locator('.hub-record-reference > p').first()).toContainText('35 kg');
  await expect(row.getByLabel('Carga en kg', { exact: true })).toHaveValue('25');
  await history.getByRole('button', { name: /Deshacer última corrección/ }).click();
  await expect(row.locator('.hub-record-reference > p').first()).toContainText('30.25 kg');
  await expect(row.getByLabel('Carga en kg', { exact: true })).toHaveValue('25');
});
