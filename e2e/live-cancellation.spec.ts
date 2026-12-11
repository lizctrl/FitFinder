import { test, expect, type Page } from '@playwright/test';
const live = (page: Page) => page.locator('#live-workout');
const snapshot = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.live.v1')!));
const history = (page: Page) => page.evaluate(() => localStorage.getItem('fitfinder.training.v1'));
async function prepare(page: Page, exercise = 'Sentadilla · Piernas') {
 await page.goto('/#live-workout');
 await live(page).getByRole('checkbox', { name: exercise, exact: true }).check();
 await live(page).getByRole('button', { name: 'Preparar sesión', exact: true }).click();
}
async function cancel(page: Page) {
 await live(page).getByText('Cancelar entrenamiento', { exact: true }).click();
 await live(page).getByRole('button', { name: 'Confirmar cancelación', exact: true }).click();
}
test('cancelación revisada y recuperación tras recargar conservan las series y solo guardan al confirmar', async ({ page }) => {
 await prepare(page);
 await live(page).getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click();
 await live(page).getByRole('spinbutton', { name: 'Carga (kg)', exact: true }).first().fill('10');
 await live(page).getByRole('button', { name: 'Completar serie', exact: true }).first().click();
 const before = await snapshot(page); const priorHistory = await history(page);
 await live(page).getByText('Cancelar entrenamiento', { exact: true }).click();
 await expect(live(page).locator('.live-cancel')).toContainText('1 serie completada y 2 pendientes');
 await live(page).getByRole('button', { name: 'Conservar entrenamiento', exact: true }).click();
 expect(await snapshot(page)).toEqual(before);
 await cancel(page);
 expect(await history(page)).toEqual(priorHistory);
 const cancelled = await snapshot(page);
 await page.reload();
 await live(page).getByRole('button', { name: 'Recuperar entrenamiento cancelado', exact: true }).click();
 const recovered = await snapshot(page);
 expect(recovered.status).toBe('paused'); expect(recovered.exercises).toEqual(before.exercises);
 expect(recovered.date).toBe(before.date); expect(recovered.id).toBe(before.id);
 expect(recovered.elapsedMs).toBe(cancelled.elapsedMs); expect(recovered.runningSince).toBeNull();
 expect(await history(page)).toEqual(priorHistory);
 await live(page).getByRole('button', { name: 'Revisar y finalizar', exact: true }).click();
 await live(page).getByRole('button', { name: 'Confirmar y guardar sesión', exact: true }).click();
 const saved = JSON.parse((await history(page))!);
 expect(saved.sessions).toHaveLength(1); expect(saved.sessions[0].items[0].sets).toBe(1);
 expect(saved.sessions[0].items[0].setDetails[0].loadKg).toBe(10);
 await page.reload(); expect(JSON.parse((await history(page))!).sessions).toHaveLength(1);
 await expect(live(page).getByRole('button', { name: 'Recuperar entrenamiento cancelado', exact: true })).toHaveCount(0);
});
test('recuperar preparación offline no inicia el reloj; Escape y teclado a 320 px', async ({ page, context }) => {
 await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click();
 await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 });
 await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);
 try {
  await page.setViewportSize({ width: 320, height: 760 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await prepare(page); const before = await snapshot(page);
  await live(page).getByText('Cancelar entrenamiento', { exact: true }).click();
  await live(page).getByRole('button', { name: 'Conservar entrenamiento', exact: true }).press('Escape');
  await expect(live(page).getByText('Cancelar entrenamiento', { exact: true })).toBeFocused();
  expect(await snapshot(page)).toEqual(before);
  await cancel(page); await page.reload();
  await live(page).getByRole('button', { name: 'Recuperar entrenamiento cancelado', exact: true }).press('Enter');
  const recovered = await snapshot(page); expect(recovered.status).toBe('prepared'); expect(recovered.startedAt).toBeNull(); expect(recovered.elapsedMs).toBe(0); expect(recovered.exercises).toEqual(before.exercises);
  await expect(page.locator('#live-title')).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
 } finally { await context.setOffline(false); }
});
test('el cronómetro pendiente debe resolverse antes de cancelar', async ({ page }) => {
 await prepare(page, 'Plancha · Core'); await live(page).getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click();
 const first = live(page).getByRole('group', { name: 'Serie 1 de Plancha', exact: true });
 await first.getByRole('button', { name: 'Iniciar cronómetro', exact: true }).click();
 const before = await snapshot(page);
 await live(page).getByText('Cancelar entrenamiento', { exact: true }).click();
 await expect(live(page).getByRole('button', { name: 'Confirmar cancelación', exact: true })).toBeDisabled();
 await expect(live(page).locator('.live-cancel')).toContainText('Aplica o descarta el cronómetro');
 expect(await snapshot(page)).toEqual(before);
});
