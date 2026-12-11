import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const key = 'fitfinder.training.v1';
const record = { id: 'repeat-original', date: '2026-12-09', name: 'Piernas con intención', minutes: 35, source: 'plan/day', notes: 'Nota de ayer', items: [
  { exerciseId: 'ex-01', sets: 2, reps: 10, loadKg: 45.359237, setDetails: [
    { reps: 10, loadKg: 5, kind: 'warmup', rpe: 3, note: 'Anterior' },
    { reps: 8, loadKg: 45.359237, kind: 'work', rpe: 8, rir: 2 },
  ] },
  { exerciseId: 'ex-02', sets: 3, reps: 12, loadKg: 20 },
] };
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', r => r.abort());
  await page.route('https://fonts.gstatic.com/**', r => r.abort());
});
test('revisa y repite series exactas sin duplicar historial ni atribuir otro plan; finaliza solo lo realizado', async ({ page }, info) => {
  await page.addInitScript(({ key, record }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions: [record] })); }, { key, record });
  await page.goto('/#live-workout');
  await page.getByText('Repetir un entrenamiento', { exact: true }).click();
  const form = page.getByRole('form', { name: 'Repetir desde el historial' });
  await expect(form.getByRole('heading', { name: record.name })).toBeVisible();
  await expect(form).toContainText('registros sin desglose');
  await form.getByText('Sentadilla · 2 series', { exact: true }).click();
  await expect(form).toContainText('8 rep × 45,359237 kg');
  expect(await page.evaluate(() => localStorage.getItem('fitfinder.live.v1'))).toBeNull();
  if (process.env.FITFINDER_REPEAT_CAPTURE) { await mkdir('docs/repeat', { recursive: true }); await form.scrollIntoViewIfNeeded(); if (info.project.name === 'webkit-mobile') { await form.getByRole('heading', { name: record.name }).evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' })); await page.screenshot({ path: `docs/repeat/preview-${info.project.name}.png`, animations: 'disabled' }); } else await page.locator('.live-replay').screenshot({ path: `docs/repeat/preview-${info.project.name}.png`, animations: 'disabled' }); }
  await form.getByRole('button', { name: 'Preparar esta sesión', exact: true }).click();
  await expect(page.locator('.live-state')).toHaveText('Preparado');
  const live = await page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.live.v1')!));
  expect(live.id).not.toBe(record.id); expect(live.source).toBe('history:repeat-original'); expect(live.notes).toBe(''); expect(live.date).toBe('2026-12-10');
  expect(live.exercises[0].sets.map((s: any) => [s.reps, s.loadKg, s.kind, s.completed, s.rpe, s.rir, s.notes])).toEqual([[10, 5, 'warmup', false, undefined, undefined, ''], [8, 45.359237, 'work', false, undefined, undefined, '']]);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key)).toEqual({ version: 1, preferences: null, sessions: [record] });
  await page.reload(); await expect(page.locator('.live-state')).toHaveText('Preparado');
  await expect(page.getByText('Repetir un entrenamiento', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click();
  await page.locator('.live-set').nth(1).getByRole('button', { name: 'Completar serie', exact: true }).click();
  await page.getByRole('button', { name: 'Revisar y finalizar', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmar y guardar sesión', exact: true }).click();
  const history = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
  expect(history.sessions).toHaveLength(2); expect(history.sessions.find((s: any) => s.id === record.id)).toEqual(record);
  const result = history.sessions.find((s: any) => s.id === live.id); expect(result.items).toHaveLength(1); expect(result.items[0].sets).toBe(1); expect(result.items[0].loadKg).toBe(45.359237);
});

test('busca y pagina todo el historial, informa resultados vacíos y rechaza una vista previa obsoleta', async ({ page }) => {
  const sessions = Array.from({ length: 42 }, (_, i) => ({ ...record, id: `repeat-${i}`, name: `Entrenamiento ${i}` }));
  await page.addInitScript(({ key, sessions }) => localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions })), { key, sessions });
  await page.goto('/#live-workout'); await page.getByText('Repetir un entrenamiento', { exact: true }).click();
  const form = page.getByRole('form', { name: 'Repetir desde el historial' });
  await expect(form.getByLabel('Sesión anterior').locator('option')).toHaveCount(20);
  await form.getByRole('button', { name: 'Sesiones anteriores', exact: true }).click(); await expect(form).toContainText('21–40 de 42');
  await form.getByRole('button', { name: 'Sesiones anteriores', exact: true }).click(); await expect(form.getByLabel('Sesión anterior').locator('option')).toHaveCount(2);
  await form.getByLabel('Buscar entrenamiento').fill('inexistente'); await expect(form).toContainText('No hay sesiones que coincidan'); await expect(form.getByRole('button', { name: 'Preparar esta sesión' })).toBeDisabled();
  await form.getByLabel('Buscar entrenamiento').fill('Entrenamiento 41'); await expect(form).toContainText('1–1 de 1');
  // A sequential change from another client must not prepare the obsolete preview.
  await page.evaluate(key => { const data = JSON.parse(localStorage.getItem(key)!); data.sessions.at(-1).items[0].setDetails[0].reps = 9; localStorage.setItem(key, JSON.stringify(data)); }, key);
  await form.getByRole('button', { name: 'Preparar esta sesión' }).click(); await expect(page.locator('.live-feedback')).toContainText('historial guardado cambió');
  expect(await page.evaluate(() => localStorage.getItem('fitfinder.live.v1'))).toBeNull();
});

test('repite sin red desde 320 px con teclado, alto contraste y movimiento reducido; vacío real', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 800 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.goto('/#live-workout'); await page.getByText('Repetir un entrenamiento', { exact: true }).click(); await expect(page.locator('.live-replay')).toContainText('Tus entrenamientos completados aparecerán aquí');
  await page.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify({ version: 1, preferences: null, sessions: [record] })), { key, record });
  await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 });
  await page.context().setOffline(true);
  try {
    await page.goto('/#live-workout'); await page.reload(); await page.getByText('Repetir un entrenamiento', { exact: true }).click();
    const submit = page.getByRole('button', { name: 'Preparar esta sesión', exact: true }); await submit.focus(); await expect(submit).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (process.env.FITFINDER_REPEAT_CAPTURE) { await mkdir('docs/repeat', { recursive: true }); await page.getByRole('heading', { name: record.name }).evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' })); await page.screenshot({ path: `docs/repeat/contrast-${info.project.name}.png`, animations: 'disabled' }); }
    await submit.press('Enter'); await expect(page.locator('.live-state')).toHaveText('Preparado'); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.live.v1')!).exercises[0].sets[1].loadKg)).toBe(45.359237);
  } finally { await page.context().setOffline(false); }
});
