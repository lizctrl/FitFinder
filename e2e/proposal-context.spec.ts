import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const disk = (page: Page) => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
async function expand(page: Page, form: string) {
 const details = page.locator('details.hub-card').filter({ has: page.locator(form) });
 if (await details.getAttribute('open') === null) await details.locator('summary').click();
}
async function prepare(page: Page) {
 await page.goto('/#home'); await expand(page, '.hub-generate');
 await page.locator('.hub-generate input[name="query"]').fill('core');
 await page.getByRole('button', { name: 'Preparar entrenamiento', exact: true }).click();
 await expect(page.locator('.hub-proposal')).toBeVisible();
}
async function changeProfile(page: Page, kind: string) {
 await expand(page, '.hub-profile'); const profile = page.locator('.hub-profile');
 if (kind === 'level') await profile.locator('[name="level"]').selectOption('Principiante');
 if (kind === 'minutes') await profile.locator('[name="minutes"]').fill('10');
 if (kind === 'days') { await profile.locator('[name="days"][value="Lunes"]').uncheck(); await profile.locator('[name="days"][value="Martes"]').check(); }
 await profile.getByRole('button', { name: 'Guardar perfil', exact: true }).click();
 await expect(page.locator('.hub-feedback')).toContainText('Perfil guardado');
}
test.beforeEach(async ({ page }) => {
 await page.addInitScript(() => {
  if (localStorage.getItem('qa-context-seeded')) return;
  localStorage.setItem('qa-context-seeded', '1');
  localStorage.setItem('fitfinder.training.v1', JSON.stringify({ version: 1, preferences: { goal: 'Constancia', level: 'Intermedio', days: ['Lunes'], minutes: 30, equipment: ['Peso corporal'], focus: '', precaution: false }, sessions: [{ id: 'existing-session', name: 'Sesión conservada', date: '2026-12-09', minutes: 10, items: [{ exerciseId: 'ex-01', sets: 2, reps: 8, loadKg: 0 }] }] }));
  localStorage.setItem('fitfinder.routines.v1', JSON.stringify([{ id: 'existing-plan', name: 'Plan conservado', items: [{ exerciseId: 'ex-01', sets: 3, reps: 8 }] }]));
  localStorage.setItem('fitfinder.favorites.v1', '["ex-01"]');
 });
});
for (const kind of ['level', 'minutes', 'days']) test(`cambiar ${kind} después de preparar bloquea guardado y conserva edición y datos`, async ({ page }, info) => {
 await prepare(page); await page.locator('.hub-proposal input[name="name"]').fill('Borrador conservado');
 await changeProfile(page, kind); const before = await disk(page);
 await page.getByRole('button', { name: 'Confirmar y guardar plan', exact: true }).click();
 await expect(page.locator('.hub-generation-status')).toContainText('Prepara otra propuesta'); await expect(page.locator('.hub-generation-status')).toBeFocused();
 await expect(page.locator('.hub-proposal input[name="name"]')).toHaveValue('Borrador conservado'); expect(await disk(page)).toEqual(before);
 if (kind === 'minutes') { await mkdir('docs/proposal-context', { recursive: true }); await page.screenshot({ path: `docs/proposal-context/stale-${info.project.name}.jpg`, type: 'jpeg', quality: 85 }); }
 await page.getByRole('button', { name: 'Preparar entrenamiento', exact: true }).click(); await expect(page.locator('.hub-generation-status')).toContainText('Propuesta local'); await expect(page.locator('.hub-proposal')).toBeVisible();
 await page.getByRole('button', { name: 'Confirmar y guardar plan', exact: true }).click(); await expect(page.locator('.hub-generation-status')).toContainText('Plan guardado');
 const after = await disk(page); expect(after['fitfinder.training.v1']).toBe(before['fitfinder.training.v1']); expect(after['fitfinder.favorites.v1']).toBe(before['fitfinder.favorites.v1']);
 expect(JSON.parse(after['fitfinder.routines.v1']).some((plan: {id: string}) => plan.id === 'existing-plan')).toBe(true);
});
for (const change of ['query', 'remote']) test(`cambiar ${change} requiere preparar de nuevo sin guardar propuesta anterior`, async ({ page }) => {
 await prepare(page); const before = await disk(page);
 if (change === 'query') await page.locator('.hub-generate input[name="query"]').fill('piernas');
 else await page.locator('.hub-generate input[name="remote"]').check();
 await page.getByRole('button', { name: 'Confirmar y guardar plan', exact: true }).click();
 await expect(page.locator('.hub-generation-status')).toContainText('Tu búsqueda o perfil cambió'); expect(await disk(page)).toEqual(before);
});
for (const change of ['query', 'profile']) test(`respuesta demorada con ${change} cambiado se descarta sin mostrar propuesta ni escribir`, async ({ page }) => {
 let release!: () => void; const gate = new Promise<void>(resolve => release = resolve); let received!: () => void; const arrived = new Promise<void>(resolve => received = resolve);
 await page.route('**/api/workout', async route => { received(); await gate; await route.fulfill({ status: 502, contentType: 'application/json', body: '{"error":"provider_unavailable"}' }); });
 try {
  await page.goto('/#home'); await expand(page, '.hub-generate'); await page.locator('.hub-generate input[name="query"]').fill('core'); await page.locator('.hub-generate input[name="remote"]').check();
  await page.getByRole('button', { name: 'Preparar entrenamiento', exact: true }).click(); await arrived;
  if (change === 'query') await page.locator('.hub-generate input[name="query"]').fill('piernas'); else await changeProfile(page, 'level');
  const before = await disk(page); release(); await expect(page.locator('.hub-generation-status')).toContainText('Prepara otra propuesta'); await expect(page.locator('.hub-proposal')).toBeHidden(); expect(await disk(page)).toEqual(before);
  await expect(page.getByRole('button', { name: 'Preparar entrenamiento', exact: true })).toBeEnabled();
 } finally { release(); }
});
test('editar valores y días de la propia propuesta sigue permitido con el mismo contexto', async ({ page }) => {
 await prepare(page); const before = await disk(page); await page.locator('.hub-proposal input[name="name"]').fill('Plan ajustado');
 await page.locator('.hub-proposal input[name="days"][value="Martes"]').check();
 await page.getByRole('button', { name: 'Confirmar y guardar plan', exact: true }).click(); await expect(page.locator('.hub-generation-status')).toContainText('Plan guardado');
 const after = await disk(page); expect(after['fitfinder.training.v1']).toBe(before['fitfinder.training.v1']); expect(after['fitfinder.favorites.v1']).toBe(before['fitfinder.favorites.v1']);
 const plans = JSON.parse(after['fitfinder.routines.v1']); expect(plans.some((p: {name: string}) => p.name === 'Plan ajustado')).toBe(true);
});
test('protección local funciona sin conexión con teclado y alto contraste a 320 px', async ({ page, context }) => {
 await page.goto('/#backups'); await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 }); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true); try {
  await page.reload(); await page.setViewportSize({ width: 320, height: 760 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await expand(page, '.hub-generate'); await page.locator('.hub-generate input[name="query"]').fill('core'); await page.getByRole('button', { name: 'Preparar entrenamiento', exact: true }).press('Enter'); await expect(page.locator('.hub-proposal')).toBeVisible();
  await page.locator('.hub-generate input[name="query"]').fill('piernas'); const before = await disk(page); await page.getByRole('button', { name: 'Confirmar y guardar plan', exact: true }).press('Enter'); await expect(page.locator('.hub-generation-status')).toBeFocused(); expect(await disk(page)).toEqual(before); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
 } finally { await context.setOffline(false); }
});
