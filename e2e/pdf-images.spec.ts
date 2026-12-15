import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const fixture = [{ id: 'pdf-synthetic', name: 'Comparación PDF sintética', items: [], groups: [
  { id: 'day-a', day: 'Lunes', name: 'Fuerza', items: [{ exerciseId: 'ex-01', sets: 3, reps: 8 }, { exerciseId: 'ex-18', sets: 1, reps: 0, durationSeconds: 30 }, { exerciseId: 'ex-07', sets: 2, reps: 8, repSide: 'each' }] },
  { id: 'day-b', day: 'Viernes', name: 'Técnica', items: [{ exerciseId: 'ex-11', sets: 2, reps: 10, repSide: 'left' }, { exerciseId: 'ex-20', sets: 2, reps: 0, durationSeconds: 40 }] },
] }];
test.beforeEach(async ({ page }) => {
  await page.addInitScript(data => localStorage.setItem('fitfinder.routines.v1', JSON.stringify(data)), fixture);
  await page.goto('/#routines');
  await page.locator('.routine-pdf-export summary').click();
});
for (const mode of ['optimized', 'missing-webp', 'corrupt-webp'] as const) {
  test(`PDF conserva rutina y genera archivo con ${mode}`, async ({ page }, info) => {
    const requests: string[] = [];
    page.on('request', request => requests.push(new URL(request.url()).pathname));
    if (mode !== 'optimized') await page.route('**/images/anatomia/responsive/*-960.webp', route => route.fulfill(mode === 'missing-webp' ? { status: 404, body: 'missing synthetic derivative' } : { status: 200, contentType: 'image/webp', body: 'synthetic undecodable data' }));
    const before = await page.evaluate(() => localStorage.getItem('fitfinder.routines.v1'));
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar rutina', exact: true }).click();
    const download = await event;
    const bytes = await readFile((await download.path())!);
    expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
    await expect(page.locator('.routine-pdf-status')).toHaveText('Descarga del PDF iniciada.');
    expect(requests.filter(path => /\/responsive\/.+-960\.webp$/.test(path))).toHaveLength(5);
    expect(requests.filter(path => /\/images\/anatomia\/[^/]+\.png$/.test(path))).toHaveLength(mode === 'optimized' ? 0 : 5);
    expect(await page.evaluate(() => localStorage.getItem('fitfinder.routines.v1'))).toBe(before);
    await download.saveAs(info.outputPath(`synthetic-${mode}.pdf`));
    await info.attach('synthetic-pdf', { path: info.outputPath(`synthetic-${mode}.pdf`), contentType: 'application/pdf' });
  });
}
test('si faltan variante y original explica el error sin descargar ni cambiar la rutina', async ({ page }) => {
  await page.route('**/images/anatomia/**', route => route.fulfill({ status: 404, body: 'synthetic missing' }));
  let downloads = 0; page.on('download', () => downloads++);
  const before = await page.evaluate(() => localStorage.getItem('fitfinder.routines.v1'));
  await page.getByRole('button', { name: 'Descargar rutina', exact: true }).click();
  await expect(page.locator('.routine-pdf-status')).toContainText('No se pudo preparar el PDF');
  await expect(page.getByRole('button', { name: 'Descargar rutina', exact: true })).toBeEnabled();
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem('fitfinder.routines.v1'))).toBe(before);
});
