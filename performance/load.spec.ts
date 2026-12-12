import { test, expect } from '@playwright/test';

test('carga inicial: métricas de laboratorio y recursos bajo demanda', async ({ page, browser }, info) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.addInitScript(() => {
    const metrics = { lcpMs: null as number | null, cls: null as number | null };
    (window as unknown as { labMetrics: typeof metrics }).labMetrics = metrics;
    if (PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) metrics.lcpMs = entry.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    }
    if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
      metrics.cls = 0;
      let start = 0;
      let last = 0;
      let value = 0;
      new PerformanceObserver(list => {
        for (const raw of list.getEntries()) {
          const entry = raw as PerformanceEntry & { hadRecentInput: boolean; value: number };
          if (entry.hadRecentInput) continue;
          if (entry.startTime - last < 1000 && entry.startTime - start < 5000) value += entry.value;
          else { start = entry.startTime; value = entry.value; }
          last = entry.startTime;
          metrics.cls = Math.max(metrics.cls ?? 0, value);
        }
      }).observe({ type: 'layout-shift', buffered: true });
    }
  });
  await page.goto('/#catalog');
  await expect(page.getByRole('button', { name: 'Ver ejercicio destacado: Sentadilla', exact: true })).toBeVisible();
  // Explicit sampling boundary: initial viewport, no scrolling or interaction,
  // after 500 ms without network activity (Playwright's networkidle condition).
  await page.waitForLoadState('networkidle');
  await expect.poll(() => page.locator('img').evaluateAll(images => images.filter(img => {
    const rect = img.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
  }).every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  const report = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const resources = (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
      .filter(entry => new URL(entry.name).origin === location.origin)
      .map(entry => ({ path: new URL(entry.name).pathname, bytes: entry.decodedBodySize, durationMs: entry.duration }));
    return {
      ...((window as unknown as { labMetrics: { lcpMs: number | null; cls: number | null } }).labMetrics),
      domContentLoadedMs: nav.domContentLoadedEventEnd,
      sampledAtMs: performance.now(),
      viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
      decodedResourceBytes: resources.reduce((total, entry) => total + entry.bytes, 0),
      resources,
    };
  });
  await info.attach('load-metrics.json', { body: JSON.stringify({ browser: browser.version(), node: process.version, ...report }, null, 2), contentType: 'application/json' });
  console.log(JSON.stringify({ project: info.project.name, run: info.repeatEachIndex + 1, ...report, resources: report.resources.length }));
  expect(requests.filter(url => /\/images\/anatomia\/[^/]+\.png(?:\?|$)/.test(url))).toEqual([]);
  expect(requests.filter(url => /\/assets\/(?:routine-pdf|html2canvas|purify|index\.es)-/.test(url))).toEqual([]);
  expect(report.resources.some(resource => resource.path.endsWith('.webp'))).toBe(true);
  expect(requests.filter(url => /\/assets\/progress-center-/.test(url))).toEqual([]);
  expect(requests.filter(url => /\/assets\/body-intelligence-/.test(url))).toEqual([]);
  expect(requests.every(url => new URL(url).origin === new URL(page.url()).origin)).toBe(true);
  expect(report.resources.filter(resource => resource.path.endsWith('.woff2')).length).toBeGreaterThanOrEqual(2);
  expect(requests.filter(url => /\/assets\/assistant-panel-/.test(url))).toEqual([]);
  expect(report.lcpMs).not.toBeNull();
  expect(report.cls).not.toBeNull();
  expect(report.decodedResourceBytes).toBeLessThanOrEqual(1_000_000);
});
