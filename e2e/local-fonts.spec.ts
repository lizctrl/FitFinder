import { test, expect, type Page } from '@playwright/test';
const saved = (page: Page) => page.evaluate(() => Object.fromEntries(['fitfinder.training.v1', 'fitfinder.routines.v1', 'fitfinder.favorites.v1'].map(key => [key, localStorage.getItem(key)])));
async function loadFonts(page: Page) {
 return page.evaluate(async () => {
  const result = await Promise.all([
   document.fonts.load('550 16px "DM Sans"', 'Entrenamiento ñ á é í ó ú ü ¿¡'),
   document.fonts.load('750 24px "Manrope"', 'Entrenamiento ñ á é í ó ú ü ¿¡'),
   document.fonts.load('650 24px "Manrope"', 'Ж Ω Đ'),
  ]);
  return result.map(faces => faces.map(face => ({ family: face.family, status: face.status })));
 });
}
test('fuentes reales cargan con pesos intermedios y acentos sin solicitudes a terceros ni escrituras', async ({ page }) => {
 const external: string[] = []; page.on('request', request => { if (new URL(request.url()).origin !== 'http://127.0.0.1:5192') external.push(request.url()); });
 await page.goto('/#catalog'); const before = await saved(page);
 const fonts = await loadFonts(page);
 expect(fonts[0]).toContainEqual({ family: 'DM Sans', status: 'loaded' });
 expect(fonts[1]).toContainEqual({ family: 'Manrope', status: 'loaded' });
 expect(fonts[2].every(face => face.status === 'loaded')).toBe(true); expect(fonts[2].length).toBeGreaterThan(0);
 expect(external).toEqual([]); expect(await saved(page)).toEqual(before);
 const paths = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname));
 expect(paths.filter(path => path.endsWith('.woff2')).length).toBeGreaterThanOrEqual(2);
});
test('apertura offline mantiene fuentes reales, integridad del cache y lectura a 320 px', async ({ page, context }) => {
 await page.goto('/#backups'); const before = await saved(page);
 await page.locator('.offline-settings>summary').click(); await page.locator('.offline-prepare').click();
 await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión', { timeout: 25000 });
 await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
 const cached = await page.evaluate(async () => {
  const keys = (await caches.keys()).filter(key => key.startsWith('fitfinder-offline-'));
  const cache = await caches.open(keys[keys.length - 1]); return (await cache.keys()).map(request => new URL(request.url).pathname);
 });
 expect(cached.filter(path => path.endsWith('.woff2'))).toHaveLength(8); expect(cached).toContain('/fonts/manrope-OFL.txt');
 await context.setOffline(true);
 try {
  await page.setViewportSize({ width: 320, height: 760 }); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  const sources: boolean[] = []; page.on('response', response => { if (response.url().endsWith('.woff2')) sources.push(response.fromServiceWorker()); });
  await page.goto('/#catalog'); await page.reload(); const fonts = await loadFonts(page);
  expect(fonts[0]).toContainEqual({ family: 'DM Sans', status: 'loaded' }); expect(fonts[1]).toContainEqual({ family: 'Manrope', status: 'loaded' });
  expect(sources.length).toBeGreaterThan(0); expect(sources.every(Boolean)).toBe(true);
  await expect(page.getByRole('heading', { name: 'Elige dónde empezar.', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await saved(page)).toEqual(before);
 } finally { await context.setOffline(false); }
});
test('si fallan las fuentes el texto y la primera sesión siguen siendo utilizables', async ({ page }) => {
 await page.route('**/fonts/*.woff2', route => route.abort());
 await page.setViewportSize({ width: 320, height: 760 }); await page.goto('/#live-workout');
 await expect(page.getByRole('heading', { name: 'Tu próximo entrenamiento', exact: true })).toBeVisible();
 await page.getByRole('checkbox', { name: 'Sentadilla · Piernas', exact: true }).check();
 await page.getByRole('button', { name: 'Preparar sesión', exact: true }).click();
 await page.getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click();
 await page.getByRole('button', { name: 'Completar serie', exact: true }).first().click();
 await page.getByRole('button', { name: 'Revisar y finalizar', exact: true }).click();
 await page.getByRole('button', { name: 'Confirmar y guardar sesión', exact: true }).click();
 const data = await page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.training.v1')!));
 expect(data.sessions).toHaveLength(1); expect(data.sessions[0].items[0].sets).toBe(1);
 await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
