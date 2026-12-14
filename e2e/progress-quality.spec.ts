import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

test.use({ timezoneId: 'America/Costa_Rica' });
const capture = process.env.FITFINDER_CAPTURE === '1';
const start = new Date('2026-12-09T12:00:00Z');
function fixture(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(start); date.setUTCDate(date.getUTCDate() - (count - 1 - index) * (count === 36 ? 2 : 1));
    return { id: `quality-${index}`, date: date.toISOString().slice(0, 10), name: `Fuerza · Sesión ${index + 1}`, minutes: 30 + index % 4 * 5, items: [
      { exerciseId: 'ex-01', sets: 3 + index % 2, reps: 10, loadKg: 10 + index * .5 },
      { exerciseId: 'ex-11', sets: 3, reps: 12, loadKg: 6 + index * .25 },
      { exerciseId: 'ex-18', sets: 2, reps: 30, loadKg: 0 },
    ] };
  });
}
async function seed(page: import('@playwright/test').Page, count = 36) {
  await page.clock.setFixedTime(new Date('2026-12-09T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.route('https://fonts.gstatic.com/**', route => route.abort());
  await page.goto('/#home');
  await expect(page.locator('.ff-progress')).toBeVisible();
  await page.locator('summary').filter({ hasText: 'Privacidad y datos de entrenamiento' }).click();
  await page.locator('.hub-import').setInputFiles({ name: 'quality.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 1, preferences: null, sessions: fixture(count) })) });
  await page.getByRole('button', { name: 'Añadir perfil y sesiones', exact: true }).click();
  await expect(page.locator('.ff-progress [data-metric="sessions"] strong')).not.toHaveText('0');
}

test('Progress revisión visual real y navegación a historial sin duplicar edición', async ({ page }, info) => {
  if (info.project.name === 'chromium-desktop') await page.setViewportSize({ width: 1440, height: 1100 });
  await seed(page);
  const center = page.locator('.ff-progress');
  await center.getByRole('combobox', { name: 'Ejercicio de progreso', exact: true }).selectOption({ label: 'Sentadilla' });
  const variant = info.project.name === 'chromium-desktop' ? 'desktop' : 'mobile';
  if (capture) {
    await mkdir('docs/progress', { recursive: true });
    if (variant === 'desktop') await center.evaluate(element => window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + scrollY - 16), behavior: 'auto' }));
    else await center.locator('.ff-progress-card').filter({ has: page.getByRole('heading', { name: 'Tu carga, en el tiempo', exact: true }) }).evaluate(element => window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + scrollY - 16), behavior: 'auto' }));
    await page.screenshot({ path: path.resolve(`docs/progress/progress-${variant}.png`) });
    if (variant === 'desktop') { const chart = center.locator('.ff-progress-card').filter({ has: page.getByRole('heading', { name: 'Tu carga, en el tiempo', exact: true }) }); await chart.evaluate(element => window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + scrollY - 16), behavior: 'auto' })); await page.screenshot({ path: path.resolve('docs/progress/charts-desktop.png') }); }
    const activity = center.locator('.ff-progress-card').filter({ has: page.getByRole('heading', { name: 'La constancia deja huella', exact: true }) });
    await activity.evaluate(element => window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + scrollY - 16), behavior: 'auto' }));
    await page.screenshot({ path: path.resolve(`docs/progress/activity-${variant}.png`) });
  }
  await center.getByRole('button', { name: 'Ver historial y corregir ↗', exact: true }).click();
  await expect(page.locator('.hub-progress select')).toBeFocused();
  await expect(page.locator('.hub-progress select')).toHaveValue('ex-01');
  await expect(page.locator('.hub-progress tbody tr')).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Progress respeta alto contraste y movimiento reducido con controles accesibles', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 900 });
  await seed(page);
  const center = page.locator('.ff-progress');
  await center.getByRole('button', { name: '90 días', exact: true }).focus();
  await center.getByRole('button', { name: '90 días', exact: true }).press('Enter');
  await expect(center.getByRole('button', { name: '90 días', exact: true })).toBeFocused();
  await expect(center.locator('.ff-progress-chart svg')).not.toHaveCount(0);
  for (const svg of await center.locator('.ff-progress-chart svg').all()) await expect(svg).toHaveAttribute('aria-hidden', 'true');
  const heatmap = center.getByRole('group', { name: 'Calendario de actividad', exact: true });
  await expect(heatmap.locator('button[tabindex="0"]')).toHaveCount(1);
  const active = heatmap.locator('button[tabindex="0"]'); await active.focus(); await active.press('Home');
  await expect(heatmap.locator('button').first()).toBeFocused();
  await expect.poll(() => page.evaluate(() => matchMedia('(forced-colors: active)').matches && matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  const slider = center.getByRole('slider', { name: 'Explorar carga por ejercicio', exact: true });
  await slider.focus(); await slider.press('Home');
  const selectedPoint = await slider.getAttribute('aria-valuetext');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(slider).toBeFocused(); await expect(slider).toHaveAttribute('aria-valuetext', selectedPoint!);
  await page.setViewportSize({ width: 320, height: 900 });
  await expect(slider).toBeFocused(); await expect(slider).toHaveAttribute('aria-valuetext', selectedPoint!);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Progress conserva todos los datos y limita el DOM con 1000 sesiones', async ({ page }, info) => {
  const started = Date.now(); await seed(page, 1000);
  const center = page.locator('.ff-progress'); await center.getByRole('button', { name: 'Todo', exact: true }).click();
  await expect(center.locator('[data-metric="sessions"] strong')).toHaveText('1000');
  expect(await center.locator('.ff-progress-day').count()).toBeLessThanOrEqual(84);
  expect(await center.locator('.ff-progress-chart circle').count()).toBeLessThanOrEqual(40);
  await expect(center).toContainText('Ventana de hasta 84 días');
  const day = center.getByLabel('Consultar día de actividad', { exact: true });
  const oldest = fixture(1000)[0].date; await day.fill(oldest);
  await expect(center.getByRole('group', { name: 'Calendario de actividad', exact: true }).getByRole('button', { name: new RegExp('.*: 1 entrenamiento') }).first()).toBeVisible();
  await expect(day).toHaveValue(oldest);
  await expect(day).toBeFocused();
  await expect(center.locator('table')).toHaveCount(0);
  await info.attach('dense-lab.json', { body: JSON.stringify({ sessions: 1000, elapsedIncludingNavigationAndImportMs: Date.now() - started, chartPoints: await center.locator('circle').count(), calendarButtons: await center.locator('.ff-progress-day').count() }), contentType: 'application/json' });
});
