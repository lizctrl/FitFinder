import { test, expect, type Page, type TestInfo } from '@playwright/test';
import { readFile, stat } from 'node:fs/promises';

test.use({ timezoneId: 'America/Costa_Rica' });
function training(count: number) {
  return { version: 1, preferences: null, sessions: Array.from({ length: count }, (_, index) => ({
    id: `perf-synthetic-${index}`, date: new Date(Date.UTC(2026, 11, 14) - index * 86400000).toISOString().slice(0, 10),
    name: `Sintética ${index}`, minutes: 30, items: [{ exerciseId: 'ex-01', sets: 3, reps: 8, loadKg: 20 + index % 10 }],
  })) };
}
async function seed(page: Page, count: number) {
  await page.addInitScript(data => {
    localStorage.setItem('fitfinder.training.v1', JSON.stringify(data));
    localStorage.setItem('fitfinder.routines.v1', JSON.stringify([{ id: 'perf-pdf', name: 'PDF sintético', items: [], groups: [{ id: 'perf-day', name: 'Fuerza', day: 'Lunes', items: [{ exerciseId: 'ex-01', sets: 3, reps: 8 }, { exerciseId: 'ex-18', sets: 1, reps: 0, durationSeconds: 30 }, { exerciseId: 'ex-07', sets: 2, reps: 8, repSide: 'each' }] }] }]));
  }, training(count));
  await page.goto('/#catalog');
  await page.waitForLoadState('networkidle');
}
// Browser clock boundaries, not Node/locator timings. Readiness is followed by two rAFs.
async function arm(page: Page, checks: { selector: string; text?: string }[]) {
  await page.evaluate(checks => {
    const state = { start: performance.now(), ends: {} as Record<string, number> };
    (window as unknown as { flow: typeof state }).flow = state;
    const pending = new Set(checks.map(check => check.selector));
    const update = () => {
      for (const check of checks) {
        const element = document.querySelector(check.selector);
        if (!pending.has(check.selector) || !element || (check.text !== undefined && element.textContent?.trim() !== check.text)) continue;
        pending.delete(check.selector);
        requestAnimationFrame(() => requestAnimationFrame(() => { state.ends[check.selector] = performance.now() - state.start; }));
      }
      if (!pending.size) observer.disconnect();
    };
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
    // Do not evaluate before the action: warm checks must target the changed state.
  }, checks);
}
async function collect(page: Page, info: TestInfo, label: string, checks: { selector: string }[], extra: object = {}) {
  await expect.poll(() => page.evaluate(selectors => {
    const flow = (window as unknown as { flow: { ends: Record<string, number> } }).flow;
    return selectors.every(check => typeof flow.ends[check.selector] === 'number');
  }, checks)).toBe(true);
  await page.waitForLoadState('networkidle');
  const report = await page.evaluate(() => {
    const flow = (window as unknown as { flow: { start: number; ends: Record<string, number> } }).flow;
    const resources = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).filter(entry => entry.startTime >= flow.start).map(entry => ({ path: new URL(entry.name).pathname, bytes: entry.decodedBodySize, transferBytes: entry.transferSize, durationMs: entry.duration }));
    return { readyAfterMs: flow.ends, resources, incrementalDecodedBytes: resources.reduce((sum, entry) => sum + entry.bytes, 0), incrementalTransferBytes: resources.reduce((sum, entry) => sum + entry.transferBytes, 0), domElements: document.querySelectorAll('*').length };
  });
  const result = { label, project: info.project.name, browser: page.context().browser()?.version(), run: info.repeatEachIndex + 1, node: process.version, ...report, ...extra };
  await info.attach('module-metrics.json', { body: JSON.stringify(result, null, 2), contentType: 'application/json' });
  console.log('MODULE_METRIC ' + JSON.stringify(result));
  return result;
}

test('Live: apertura diferida con historial sintético', async ({ page }, info) => {
  await seed(page, 30);
  const raw = await page.evaluate(() => localStorage.getItem('fitfinder.training.v1'));
  const checks = [{ selector: '.live-setup' }];
  await arm(page, checks);
  await page.evaluate(() => { location.hash = 'live-workout'; });
  await expect(page.getByRole('form', { name: 'Preparar entrenamiento en vivo' })).toBeVisible();
  const report = await collect(page, info, 'live-cold', checks, { sessions: 30 });
  expect(report.resources.some(resource => /\/assets\/live-workout-/.test(resource.path))).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('fitfinder.training.v1'))).toBe(raw);
});

test('Mi espacio: Progress y Body concurrentes con 1000 sesiones, filtro posterior', async ({ page }, info) => {
  await seed(page, 1000);
  const raw = await page.evaluate(() => localStorage.getItem('fitfinder.training.v1'));
  const checks = [{ selector: '.ff-progress [data-metric="sessions"] strong' }, { selector: '.body-exercises li' }];
  await arm(page, checks);
  await page.evaluate(() => { location.hash = 'home'; });
  await expect(page.locator('.ff-progress')).toBeVisible();
  await expect(page.locator('.body-intelligence')).toBeVisible();
  const report = await collect(page, info, 'progress-body-cold-shared-navigation', checks, { sessions: 1000, sharedTransition: true });
  expect(report.resources.some(resource => /\/assets\/progress-center-/.test(resource.path))).toBe(true);
  expect(report.resources.some(resource => /\/assets\/body-intelligence-/.test(resource.path))).toBe(true);
  const warm = [{ selector: '.ff-progress [data-metric="sessions"] strong', text: '1000' }];
  await arm(page, warm);
  await page.locator('.ff-progress').getByRole('button', { name: 'Todo', exact: true }).click();
  await expect(page.locator(warm[0].selector)).toHaveText('1000');
  await collect(page, info, 'progress-warm-all-history', warm, { sessions: 1000 });
  expect(await page.locator('.ff-progress-day').count()).toBeLessThanOrEqual(84);
  expect(await page.evaluate(() => localStorage.getItem('fitfinder.training.v1'))).toBe(raw);
});

test('PDF: primera generación y repetición, 3 ejercicios con ilustraciones', async ({ page }, info) => {
  await seed(page, 0);
  await page.evaluate(() => { location.hash = 'routines'; });
  const panel = page.locator('.routine-pdf-export');
  await panel.locator('summary').click();
  const raw = await page.evaluate(() => localStorage.getItem('fitfinder.routines.v1'));
  for (const label of ['pdf-cold', 'pdf-warm']) {
    const checks = [{ selector: '.routine-pdf-status', text: 'Descarga del PDF iniciada.' }];
    // Includes automation dispatch after the browser mark; not an INP measurement.
    await arm(page, checks);
    const event = page.waitForEvent('download');
    await panel.getByRole('button', { name: 'Descargar rutina', exact: true }).click();
    const download = await event;
    const file = (await download.path())!;
    const bytes = await readFile(file);
    expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
    const report = await collect(page, info, label, checks, { exercises: 3, pdfBytes: (await stat(file)).size });
    if (label === 'pdf-cold') {
      expect(report.resources.some(resource => /\/assets\/routine-pdf-/.test(resource.path))).toBe(true);
      expect(report.resources.filter(resource => /\/images\/anatomia\/responsive\/.+-960\.webp$/.test(resource.path))).toHaveLength(3);
      expect(report.resources.filter(resource => /\/images\/anatomia\/[^/]+\.png$/.test(resource.path))).toEqual([]);
    }
    expect(await page.evaluate(() => localStorage.getItem('fitfinder.routines.v1'))).toBe(raw);
  }
});
