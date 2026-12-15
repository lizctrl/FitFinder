import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const payload = '<img src=x onerror="window.__ffInjected=1">';
const fixture = {
  app: 'fitfinder', version: 2, exportedAt: '2026-12-15T18:00:00Z', favorites: ['ex-01'],
  routines: [{ id: '__proto__', name: payload, items: [{ exerciseId: 'ex-01', sets: 1, reps: 8 }] }],
  training: { version: 1, preferences: null, sessions: [{ id: 'synthetic-security', date: '2026-12-14', name: payload, notes: payload, minutes: 10, items: [{ exerciseId: 'ex-01', sets: 1, reps: 8, loadKg: 10 }] }] },
};

test('respaldo hostil se muestra como texto; claves especiales no contaminan prototipos y se conservan datos', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-15T18:00:00Z'));
  await page.goto('/#backups');
  const raw = JSON.stringify(fixture).replace(/}$/, ',"__proto__":{"ffPolluted":true},"constructor":{"prototype":{"ffPolluted":true}}}');
  await page.locator('#backup-file').setInputFiles({ name: 'synthetic-untrusted.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
  await expect(page.locator('.backup-preview')).toBeVisible();
  await expect(page.locator('.backup-routine-names')).toContainText(payload);
  await page.locator('#backup-confirm').click();
  await expect(page.locator('#backup-status')).toContainText('1 sesiones');
  await page.goto('/#routines');
  await expect(page.locator('.routines-list')).toContainText(payload);
  await expect(page.locator('img[onerror]')).toHaveCount(0);
  await expect(page.locator('script').filter({ hasText: '__ffInjected' })).toHaveCount(0);
  expect(await page.evaluate(() => ({ injected: (window as unknown as { __ffInjected?: number }).__ffInjected ?? null, polluted: ({} as { ffPolluted?: boolean }).ffPolluted ?? null }))).toEqual({ injected: null, polluted: null });
  await page.reload();
  await expect(page.locator('.routines-list')).toContainText(payload);
  await page.goto('/#backups');
  const event = page.waitForEvent('download');
  await page.locator('#backup-export').click();
  const exported = JSON.parse(await readFile((await (await event).path())!, 'utf8'));
  expect(exported.routines[0].name).toBe(payload);
  expect(exported.routines[0].id).toBe('__proto__');
  expect(exported.training.sessions[0].notes).toBe(payload);
  expect(Object.hasOwn(exported, '__proto__')).toBe(false);
  expect(Object.hasOwn(exported, 'constructor')).toBe(false);
  expect(await page.evaluate(() => ({} as { ffPolluted?: boolean }).ffPolluted ?? null)).toBeNull();
});

test('importación inválida no permite escritura parcial ni borra datos existentes', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-15T18:00:00Z'));
  await page.addInitScript(() => localStorage.setItem('fitfinder.favorites.v1', '["ex-18"]'));
  await page.goto('/#backups');
  const names = ['fitfinder.training.v1', 'fitfinder.routines.v1', 'fitfinder.favorites.v1'];
  const snapshot = () => page.evaluate(keys => keys.map(key => localStorage.getItem(key)), names);
  const before = await snapshot();
  for (const data of [null, { ...fixture, favorites: ['unknown-id'] }, { ...fixture, training: { ...fixture.training, sessions: [{ ...fixture.training.sessions[0], items: [{ exerciseId: 'ex-01', sets: 1, reps: 8, loadKg: -1 }] }] } }]) {
    await page.locator('#backup-file').setInputFiles({ name: 'synthetic-invalid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
    await expect(page.locator('.backup-preview')).toBeHidden();
    expect(await snapshot()).toEqual(before);
  }
});
