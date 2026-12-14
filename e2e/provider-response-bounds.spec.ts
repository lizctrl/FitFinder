import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('rechazo del proveedor ofrece propuesta local sin guardar ni transmitir a terceros', async ({ page }, info) => {
  let calls = 0;
  await page.route('**/api/workout', route => {
    calls++;
    return route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ error: 'provider_unavailable' }) });
  });
  await page.goto('/#home');
  const originals = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  await page.locator('details.hub-card').filter({ has: page.locator('.hub-generate') }).locator('summary').click();
  await page.locator('.hub-generate input[name="query"]').fill('core principiante');
  await page.locator('.hub-generate input[name="remote"]').check();
  await page.getByRole('button', { name: 'Preparar entrenamiento', exact: true }).click();
  await expect(page.locator('.hub-generation-status')).toContainText('Usamos el motor local');
  await expect(page.locator('.hub-proposal')).toBeVisible();
  await expect(page.locator('.hub-proposal-items')).toContainText('Plancha');
  expect(calls).toBe(1);
  expect(await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)))).toEqual(originals);
  await page.locator('.hub-generation-status').scrollIntoViewIfNeeded();
  await mkdir('docs/provider-response-bounds', { recursive: true });
  await page.screenshot({ path: `docs/provider-response-bounds/fallback-${info.project.name}.jpg`, type: 'jpeg', quality: 85 });
});
