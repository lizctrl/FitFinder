import { acquireEditor, releaseEditor } from './helpers/write-access';
import { test, expect, type Page } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
const key = 'fitfinder.training.v1';
const entry = { id: 'safety-original', date: '2026-12-09', name: 'Entrenamiento conservado', minutes: 20, items: [{ exerciseId: 'ex-01', sets: 3, reps: 12, loadKg: 20 }] };
const profile = { goal: 'Constancia', level: 'Principiante', days: ['Lunes'], minutes: 30, equipment: ['Peso corporal'], focus: '', precaution: false };
const incoming = { version: 1, preferences: null, sessions: [{ ...entry, id: 'imported' }] };
async function remoteEdit(page: Page) {
  await page.goto('/#home'); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click();
  await page.locator('[data-edit-session]').click();
  const form = page.getByRole('form', { name: 'Corregir datos de la sesión', exact: true });
  await form.getByLabel('Nombre de la sesión', { exact: true }).fill('Actualizado en otra pestaña');
  await form.getByRole('button', { name: 'Guardar datos de la sesión', exact: true }).click();
}
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', r => r.abort()); await page.route('https://fonts.gstatic.com/**', r => r.abort());
  await page.addInitScript(({ key, entry, profile }) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ version: 1, preferences: profile, sessions: [entry] }));
      localStorage.setItem('fitfinder.routines.v1', JSON.stringify([{ id: 'qa-plan', name: 'Plan de prueba', items: [{ exerciseId: 'ex-01', sets: 3, reps: 12 }] }]));
    }
  }, { key, entry, profile });
});
for (const action of ['perfil', 'registro', 'importación', 'borrado', 'respaldo']) {
  test(`protege el historial de otra pestaña al intentar ${action} y conserva la visita exportable`, async ({ page, context }, info) => {
    await page.goto('/#home');
    await expect(page.locator('.hub-next')).toContainText('Tus datos se guardan en este navegador');
    if (action === 'perfil') { await page.locator('summary').filter({ hasText: 'Tu perfil de entrenamiento' }).click(); await page.locator('.hub-profile input[name="minutes"]').fill('45'); }
    if (action === 'registro') {
      await page.locator('summary').filter({ hasText: 'Registrar entrenamiento realizado' }).click();
      await page.getByRole('combobox', { name: 'Sesión guardada', exact: true }).selectOption({ label: 'Plan de prueba' });
      await page.getByRole('checkbox', { name: 'Sentadilla', exact: true }).check();
    }
    if (action === 'importación' || action === 'borrado') await page.locator('summary').filter({ hasText: 'Privacidad y datos de entrenamiento' }).click();
    if (action === 'borrado') await page.getByText('Borrar perfil y sesiones', { exact: true }).click();
    if (action === 'respaldo') {
      await page.goto('/#backups'); await expect(page.locator('#backup-file')).toBeVisible();
      await page.locator('#backup-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'fitfinder', version: 2, exportedAt: '2026-12-10T18:00:00Z', favorites: ['ex-01'], routines: [], training: incoming })) });
    }
    const other = await context.newPage(); await releaseEditor(page); await remoteEdit(other); await other.close(); await acquireEditor(page);
    if (action === 'perfil') { await page.getByRole('button', { name: 'Guardar perfil', exact: true }).click(); await expect(page.locator('.hub-feedback')).toContainText('historial guardado cambió'); await expect(page.locator('.hub-profile input[name="minutes"]')).toHaveValue('45'); }
    if (action === 'registro') { await page.getByRole('button', { name: 'Confirmar registro', exact: true }).click(); await expect(page.locator('.hub-log-status')).toContainText('historial guardado cambió'); await expect(page.getByRole('checkbox', { name: 'Sentadilla', exact: true })).toBeChecked(); }
    if (action === 'importación') { await page.locator('.hub-import').setInputFiles({ name: 'training.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(incoming)) }); await expect(page.locator('.hub-import-status')).toContainText('historial guardado cambió'); }
    if (action === 'borrado') { await page.getByRole('button', { name: 'Revisar borrado de perfil y sesiones', exact: true }).click(); await page.getByRole('button', { name: 'Borrar definitivamente perfil y sesiones', exact: true }).click(); await expect(page.locator('.hub-delete-status')).toContainText('historial guardado cambió'); }
    if (action === 'respaldo') { await page.getByRole('button', { name: 'Añadir respaldo', exact: true }).click(); await expect(page.locator('.backup-status')).toContainText('historial guardado cambió'); await expect(page.locator('.backup-preview')).toBeVisible(); expect(await page.evaluate(() => localStorage.getItem('fitfinder.favorites.v1'))).toBeNull(); }
    const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
    expect(saved.sessions).toHaveLength(1); expect(saved.sessions[0].name).toBe('Actualizado en otra pestaña'); expect(saved.preferences.minutes).toBe(30);
    if (process.env.FITFINDER_MARKET_CAPTURE && action === 'registro') { await mkdir('docs/market', { recursive: true }); await page.locator('.hub-log').screenshot({ path: `docs/market/protected-${info.project.name}.png`, animations: 'disabled', style: '.site-header,.skip-link{visibility:hidden!important}' }); }
    if (!page.url().endsWith('#backups')) await page.getByRole('link', { name: 'Protege tu progreso con un respaldo', exact: true }).click(); await expect(page.locator('#backup-export')).toBeVisible();
    const download = page.waitForEvent('download'); await page.locator('#backup-export').click();
    const backup = JSON.parse(await readFile((await (await download).path())!, 'utf8')); expect(backup.training.sessions[0].name).toBe(entry.name);
    await page.reload(); await page.goto('/#home'); await page.getByRole('button', { name: 'Ver mi diario', exact: true }).click(); await expect(page.locator('.diary-session h3')).toHaveText('Actualizado en otra pestaña');
  });
}


test('el acceso a respaldo es operable con teclado a 320 px y alto contraste', async ({ page }) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.emulateMedia({forcedColors: 'active', reducedMotion: 'reduce'});
  await page.goto('/#home');
  const link = page.getByRole('link', {name: 'Protege tu progreso con un respaldo', exact: true});
  await link.focus(); await link.press('Enter');
  await expect(page.locator('#backup-export')).toBeVisible();
  await expect(page).toHaveURL(/#backups$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const changed of [false, true]) test(`borrado explícito de JSON corrupto ${changed ? 'rechaza cambios posteriores' : 'permite limpiar el original'}`, async ({ page }) => {
  await page.goto('/#home'); await page.evaluate(key => localStorage.setItem(key, '{roto'), key); await page.reload();
  await page.locator('summary').filter({ hasText: 'Privacidad y datos de entrenamiento' }).click();
  await page.getByText('Borrar perfil y sesiones', {exact: true}).click();
  if (changed) await page.evaluate(key => localStorage.setItem(key, '{otro'), key);
  await page.getByRole('button', {name: 'Revisar borrado de perfil y sesiones', exact: true}).click(); await page.getByRole('button', {name: 'Borrar definitivamente perfil y sesiones', exact: true}).click();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(changed ? '{otro' : null);
  await expect(page.locator('.hub-delete-status')).toContainText(changed ? 'historial guardado cambió' : 'Perfil y sesiones borrados');
});
