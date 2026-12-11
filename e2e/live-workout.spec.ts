import { test, expect, type Page, type TestInfo, type Locator } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const START = new Date('2026-12-10T18:00:00Z');
const LIVE_KEY = 'fitfinder.live.v1';
const TRAINING_KEY = 'fitfinder.training.v1';
const live = (page: Page) => page.locator('#live-workout');
const row = (page: Page, index = 0) => live(page).locator('.live-set').nth(index);
const state = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), LIVE_KEY);
const history = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), TRAINING_KEY);
async function change(input: Locator, value: string) { await input.fill(value); await input.press('Tab'); }
async function capture(page: Page, info: TestInfo, stage: string) {
  if (!process.env.FITFINDER_LIVE_CAPTURE) return;
  await mkdir('docs/live', { recursive: true });
  if(stage==='running'){const summaries=live(page).locator('.live-set-options[open]>summary');while(await summaries.count()){await summaries.first().evaluate(el=>el.scrollIntoView({block:'center'}));await summaries.first().click();}}
  const target=stage==='running'?row(page,1).getByLabel('Repeticiones',{exact:true}):['summary','completed'].includes(stage)?live(page).locator('.live-summary'):live(page).locator('#live-title');
  await target.evaluate((el,stage)=>el.scrollIntoView({block:stage==='running'?'center':'start'}),stage);
  await page.screenshot({ path: `docs/live/${stage}-${info.project.name}.png`, animations: 'disabled' });
}
async function manual(page: Page, exerciseIds = ['ex-01']) {
  await page.goto('/#live-workout');
  await expect(live(page).getByRole('form', { name: 'Preparar entrenamiento en vivo' })).toBeVisible();
  await live(page).getByLabel('Nombre del entrenamiento', { exact: true }).fill('Live · prueba real');
  for (const id of exerciseIds) await live(page).locator(`.live-choices input[value="${id}"]`).check();
  await live(page).getByRole('button', { name: 'Preparar sesión', exact: true }).click();
  await expect(live(page).locator('.live-state')).toHaveText('Preparado');
}
async function begin(page: Page) {
  await live(page).getByRole('button', { name: 'Comenzar entrenamiento', exact: true }).click();
  await expect(live(page).locator('.live-state')).toHaveText('En curso');
}
async function downloadActive(page: Page) {
  await live(page).getByText('Protege esta sesión', {exact:true}).click();
  const event = page.waitForEvent('download');
  await live(page).getByRole('button', { name: 'Descargar sesión activa', exact: true }).click();
  return JSON.parse(await readFile((await (await event).path())!, 'utf8'));
}
const plan = [{ id: 'live-plan', name: 'Diciembre', items: [], groups: [{ id: 'live-day', day: 'Jueves', name: 'Piernas del día', scheduledDate: '2026-12-10', items: [{ exerciseId: 'ex-01', sets: 2, reps: 8, restSeconds: 90 }] }] }];

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(START);
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.route('https://fonts.gstatic.com/**', route => route.abort());
});

test('sesión manual conserva series variables, unidades y esfuerzo, finaliza una vez y actualiza analítica', async ({ page }, info) => {
  await manual(page); await capture(page, info, 'prepared'); await begin(page);
  await change(row(page).getByLabel('Repeticiones', { exact: true }), '10');
  await change(row(page).getByLabel('Carga (kg)', { exact: true }), '20');
  await row(page).getByText('Tipo, esfuerzo y notas', { exact: true }).click();
  await row(page).getByLabel('Tipo de serie', { exact: true }).selectOption('warmup');
  await row(page).getByRole('button', { name: 'Completar serie', exact: true }).click();
  await expect(live(page).getByRole('progressbar', { name: 'Series completadas' })).toHaveAttribute('value', '1');
  await change(row(page, 1).getByLabel('Repeticiones', { exact: true }), '8');
  await live(page).getByLabel('Unidad de carga', { exact: true }).selectOption('lb');
  await change(row(page, 1).getByLabel('Carga (lb)', { exact: true }), '100');
  await live(page).getByLabel('Unidad de carga', { exact: true }).selectOption('kg');
  await expect(row(page, 1).getByLabel('Carga (kg)', { exact: true })).toHaveValue('45.3592');
  await row(page, 1).getByText('Tipo, esfuerzo y notas', { exact: true }).click();
  await change(row(page, 1).getByLabel('RPE (opcional)', { exact: true }), '8.5');
  // Changes rerender controls; reopen secondary options when needed.
  if (!await row(page, 1).getByLabel('RIR (opcional)', { exact: true }).isVisible()) await row(page, 1).getByText('Tipo, esfuerzo y notas', { exact: true }).click();
  await change(row(page, 1).getByLabel('RIR (opcional)', { exact: true }), '2');
  if (!await row(page, 1).getByLabel('Nota de la serie', { exact: true }).isVisible()) await row(page, 1).getByText('Tipo, esfuerzo y notas', { exact: true }).click();
  await change(row(page, 1).getByLabel('Nota de la serie', { exact: true }), 'Última efectiva');
  await row(page, 1).getByRole('button', { name: 'Completar serie', exact: true }).click();
  await change(live(page).getByLabel('Nota del entrenamiento', { exact: true }), 'Entrenamiento sintético de QA');
  await capture(page, info, 'running');
  await page.clock.setFixedTime(new Date(START.getTime() + 65000));
  await live(page).getByRole('button', { name: 'Revisar y finalizar', exact: true }).click();
  await expect(live(page).locator('.live-summary-stats')).toContainText('2 series');
  await expect(live(page).locator('.live-summary-stats')).toContainText('18 repeticiones');
  await capture(page, info, 'summary');
  await live(page).getByRole('button', { name: 'Confirmar y guardar sesión', exact: true }).click();
  await expect(live(page).locator('.live-success')).toContainText('Sesión completada');
  await capture(page, info, 'completed');
  const saved = (await history(page)).sessions;
  expect(saved).toHaveLength(1); expect(saved[0].items[0].setDetails).toHaveLength(2);
  expect(saved[0].items[0].setDetails[0].kind).toBe('warmup');
  expect(saved[0].items[0].setDetails[1]).toMatchObject({ reps: 8, loadKg: 45.359237, rpe: 8.5, rir: 2, note: 'Última efectiva' });
  expect(saved[0].durationSeconds).toBe(65); expect(saved[0].notes).toBe('Entrenamiento sintético de QA');
  await page.reload(); await expect(live(page).locator('.live-success')).toBeVisible();
  expect((await history(page)).sessions).toHaveLength(1);
  await live(page).getByRole('link', { name: 'Ver mi progreso ↗', exact: true }).click();
  await expect(page.locator('.ff-progress [data-metric="sessions"]>strong')).toHaveText('1');
  await expect(page.locator('.ff-progress-methodology')).toContainText('18 repeticiones acumuladas');
  await expect(page.locator('.ff-progress [data-metric="volumeKg"]>strong')).toHaveText('562,873896');
  await page.locator('.body-modes').getByRole('button', {name:'Actividad muscular',exact:true}).click();
  await expect(page.locator('.body-range')).toContainText('2 series');
  const actualVolume = saved[0].items[0].setDetails.reduce((sum: number, set: { reps: number; loadKg: number }) => sum + set.reps * set.loadKg, 0);
  expect(actualVolume).toBeCloseTo(562.873896, 6);
  await expect(page.locator('.hub-progress').getByText('Series realizadas', { exact: true })).toBeVisible();
  await page.locator('.hub-progress').getByText('Editar con valores iguales',{exact:true}).click();
  await page.locator('.hub-progress').getByRole('button', { name: /^Corregir Sentadilla/ }).click();
  await expect(page.locator('.hub-history-detail-warning')).toBeVisible();
  await page.locator('.hub-history-editor').getByLabel('Carga registrada en kg', { exact: true }).fill('25');
  await page.locator('.hub-history-editor').getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  expect((await history(page)).sessions[0].items[0].setDetails).toBeUndefined();
  await page.locator('.hub-progress').getByRole('button', { name: /^Deshacer última corrección/ }).click();
  expect((await history(page)).sessions[0].items[0].setDetails).toEqual(saved[0].items[0].setDetails);
});

test('pausa, relojes persistentes, segundo plano simulado y recuperación tras recarga sin perder series', async ({ page }, info) => {
  await manual(page); await begin(page);
  await row(page).getByRole('button', { name: 'Completar serie', exact: true }).click();
  await page.clock.setFixedTime(new Date(START.getTime() + 20000));
  await expect(live(page).locator('[data-live-clock]')).toHaveText('00:20');
  await expect(live(page).locator('[data-live-rest]')).toHaveText('00:40');
  await live(page).getByRole('button', { name: 'Pausar descanso', exact: true }).click();
  await page.clock.setFixedTime(new Date(START.getTime() + 30000));
  await expect(live(page).locator('[data-live-rest]')).toHaveText('00:40');
  await live(page).getByRole('button', { name: '+30 s', exact: true }).click();
  await expect(live(page).locator('[data-live-rest]')).toHaveText('01:10');
  await live(page).getByRole('button', { name: 'Reanudar descanso', exact: true }).click();
  await live(page).getByRole('button', { name: 'Pausar entrenamiento', exact: true }).click();
  await expect(live(page).locator('.live-state')).toHaveText('Pausado');
  await capture(page, info, 'paused');
  await page.clock.setFixedTime(new Date(START.getTime() + 90000));
  await expect(live(page).locator('[data-live-clock]')).toHaveText('00:30');
  await live(page).getByRole('button', { name: 'Reanudar entrenamiento', exact: true }).click();
  // No tick count is trusted: an epoch jump represents suspended timer callbacks.
  await page.clock.setFixedTime(new Date(START.getTime() + 120000));
  await page.reload(); await expect(live(page).locator('.live-state')).toHaveText('Interrumpido');
  await expect(live(page).locator('[data-live-clock]')).toHaveText('01:00');
  await expect(live(page).getByRole('progressbar', { name: 'Series completadas' })).toHaveAttribute('value', '1');
  await capture(page, info, 'interrupted');
  await page.clock.setFixedTime(new Date(START.getTime() + 180000));
  await expect(live(page).locator('[data-live-clock]')).toHaveText('01:00');
  await live(page).getByRole('button', { name: 'Recuperar y continuar', exact: true }).click();
  await page.context().setOffline(true);
  try {
    await row(page, 1).getByRole('button', { name: 'Completar serie', exact: true }).click();
    await expect(live(page).getByRole('progressbar', { name: 'Series completadas' })).toHaveAttribute('value', '2');
    expect((await state(page)).exercises[0].sets.filter((s: { completed: boolean }) => s.completed)).toHaveLength(2);
  } finally { await page.context().setOffline(false); }
  await live(page).getByRole('button', { name: 'Pausar entrenamiento', exact: true }).click();
  await page.reload(); await expect(live(page).locator('.live-state')).toHaveText('Pausado');
  expect((await state(page)).exercises[0].sets.filter((s: { completed: boolean }) => s.completed)).toHaveLength(2);
});

test('gestiona catálogo real, sustitución, orden, series y cancelación confirmada', async ({ page }) => {
  await manual(page); await begin(page);
  await live(page).getByText('Gestionar este ejercicio', { exact: true }).click();
  await live(page).getByLabel('Alternativa del mismo grupo muscular', { exact: true }).selectOption('ex-02');
  await live(page).getByRole('button', { name: 'Sustituir ejercicio', exact: true }).click();
  await live(page).getByRole('button', { name: 'Confirmar sustitución', exact: true }).click();
  await expect(live(page).locator('.live-exercise')).toHaveAttribute('data-exercise-id', 'ex-02');
  await live(page).getByText('＋ Agregar ejercicio', { exact: true }).click();
  await live(page).getByLabel('Ejercicio para agregar', { exact: true }).selectOption('ex-01');
  await live(page).getByRole('button', { name: 'Agregar a la sesión', exact: true }).click();
  await live(page).getByLabel('Ejercicio actual', { exact: true }).selectOption('1');
  await live(page).getByText('Gestionar este ejercicio', { exact: true }).click();
  await live(page).getByRole('button', { name: 'Subir ejercicio', exact: true }).click();
  expect((await state(page)).exercises.map((e: { exerciseId: string }) => e.exerciseId)).toEqual(['ex-01', 'ex-02']);
  await live(page).getByRole('button', { name: '＋ Añadir serie', exact: true }).click();
  await expect(live(page).locator('.live-set')).toHaveCount(2);
  await row(page, 1).getByText('Tipo, esfuerzo y notas', { exact: true }).click();
  await row(page, 1).getByRole('button', { name: 'Quitar serie', exact: true }).click();
  await row(page, 1).getByRole('button', { name: 'Confirmar quitar serie', exact: true }).click();
  await expect(live(page).locator('.live-set')).toHaveCount(1);
  await live(page).getByRole('button', { name: 'Técnica e instrucciones', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();await page.locator('.detail-favorite').click(); await page.keyboard.press('Escape');await expect(page.locator('#favorite-count')).toHaveText('1');await expect(live(page).getByRole('button',{name:'Técnica e instrucciones',exact:true})).toBeFocused();
  await live(page).getByLabel('Ejercicio actual', { exact: true }).selectOption('1');
  await live(page).getByText('Gestionar este ejercicio', { exact: true }).click();
  await live(page).getByText('Eliminar ejercicio', { exact: true }).click();
  await live(page).getByRole('button', { name: 'Confirmar quitar ejercicio', exact: true }).click();
  await expect(live(page).getByLabel('Ejercicio actual', { exact: true }).locator('option')).toHaveCount(1);
  await live(page).getByText('Cancelar entrenamiento', { exact: true }).click();
  expect((await state(page)).status).toBe('running');
  await live(page).getByRole('button', { name: 'Confirmar cancelación', exact: true }).click();
  await expect(live(page)).toContainText('Entrenamiento cancelado. No se añadió al historial.');
  expect(await history(page)).toBeNull();
  await page.reload(); await expect(live(page)).toContainText('Entrenamiento cancelado');
});

test('inicia desde un grupo fechado y conserva prescripción y descanso sin alterar la agenda', async ({ page }) => {
  await page.addInitScript(value => localStorage.setItem('fitfinder.routines.v1', JSON.stringify(value)), plan);
  await page.goto('/#routines');
  await page.getByRole('button', { name: 'Entrenar este grupo', exact: true }).click();
  await expect(live(page).locator('.live-state')).toHaveText('Preparado');
  expect((await state(page)).source).toBe('live-plan/live-day');
  expect((await state(page)).exercises[0]).toMatchObject({ exerciseId: 'ex-01', restSeconds: 90 });
  await expect(row(page).getByLabel('Repeticiones', { exact: true })).toHaveValue('8');
  await expect(live(page).locator('.live-set')).toHaveCount(2);
  await begin(page); await row(page).getByRole('button', { name: 'Completar serie', exact: true }).click();
  await expect(live(page).locator('[data-live-rest]')).toHaveText('01:30');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fitfinder.routines.v1')!))).toEqual(plan);
  await page.goto('/#home');
  await page.getByRole('link', { name: 'Entrenar en vivo', exact: true }).click();
  await expect(live(page).getByRole('progressbar', { name: 'Series completadas' })).toHaveAttribute('value', '1');
  await live(page).getByRole('button',{name:'Revisar y finalizar',exact:true}).click();await live(page).getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();
  expect((await history(page)).sessions[0].source).toBe('live-plan/live-day');
  await page.goto('/#routines');await expect(page.locator('.routine-calendar-entry')).toContainText('1 sesión realizada');
});

test('respaldo activo restaura en contexto nuevo, rechaza archivos inválidos y no reemplaza sesión existente', async ({ page, browser }, info) => {
  await manual(page); await begin(page);
  await row(page).getByRole('button', { name: 'Completar serie', exact: true }).click();
  const exported = await downloadActive(page);
  expect(exported.workout.status).toBe('interrupted');expect(exported.workout.runningSince).toBeNull();expect(exported.workout.rest.startedAt).toBeNull();
  const restored = await browser.newPage({ viewport: page.viewportSize()!, isMobile: info.project.name === 'webkit-mobile' });
  try {
    await restored.clock.setFixedTime(START);
    await restored.route('https://fonts.googleapis.com/**', route => route.abort());
    await restored.route('https://fonts.gstatic.com/**', route => route.abort());
    await restored.goto(new URL('/#live-workout', page.url()).href);
    await live(restored).getByText('Protege esta sesión', {exact:true}).click();
    const input = live(restored).getByLabel('Restaurar sesión activa', { exact: true });
    const upload = (data: unknown) => input.setInputFiles({ name: 'live-qa.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
    await upload({ app: 'fitfinder', version: 999 });
    await expect(live(restored).getByRole('button', { name: 'Confirmar restauración activa', exact: true })).toBeHidden();
    expect(await state(restored)).toBeNull();
    await upload(exported);
    await live(restored).getByRole('button',{name:'Cancelar restauración activa',exact:true}).click();expect(await state(restored)).toBeNull();
    await upload(exported);
    expect(await state(restored)).toBeNull();
    await live(restored).getByRole('button', { name: 'Confirmar restauración activa', exact: true }).click();
    await expect(live(restored).locator('.live-state')).toHaveText('Interrumpido');
    expect((await state(restored)).id).toBe((await state(page)).id);
    expect((await state(restored)).exercises[0].sets[0].completed).toBe(true);
    await upload(exported);
    const confirm = live(restored).getByRole('button', { name: 'Confirmar restauración activa', exact: true });
    if (await confirm.isVisible()) await confirm.click();
    expect((await state(restored)).status).toBe('interrupted');
    await live(restored).getByRole('button', { name: 'Recuperar y continuar', exact: true }).click();
    await live(restored).getByRole('button', { name: 'Revisar y finalizar', exact: true }).click();
    await live(restored).getByRole('button', { name: 'Confirmar y guardar sesión', exact: true }).click();
    expect((await history(restored)).sessions).toHaveLength(1);
  } finally { await restored.close(); }
});

test('320 px, alto contraste, movimiento reducido y teclado mantienen controles alcanzables', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await manual(page);
  const beginButton = live(page).getByRole('button', { name: 'Comenzar entrenamiento', exact: true });
  await beginButton.focus(); await expect(beginButton).toBeFocused(); await beginButton.press('Enter');
  await expect(live(page).locator('.live-state')).toHaveText('En curso');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const complete = row(page).getByRole('button', { name: 'Completar serie', exact: true });
  const size = await complete.boundingBox(); expect(size!.height).toBeGreaterThanOrEqual(44);
  await complete.focus(); await complete.press('Enter');
  await expect(live(page).getByRole('progressbar', { name: 'Series completadas' })).toHaveAttribute('value', '1');
  const pause = live(page).getByRole('button', { name: 'Pausar entrenamiento', exact: true });
  await pause.focus(); await pause.press('Enter'); await expect(live(page).locator('.live-state')).toHaveText('Pausado');
  for (const width of [768, 1440]) { await page.setViewportSize({ width, height: 900 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); }
});

test('editar tras revisar exige nueva revisión y conserva foco al completar y cambiar tipo',async({page})=>{
 await manual(page);await begin(page);
 const first=row(page).getByRole('button',{name:'Completar serie',exact:true});await first.focus();await first.press('Enter');
 await expect(row(page,1).getByLabel('Repeticiones',{exact:true})).toBeFocused();
 await row(page,1).getByText('Tipo, esfuerzo y notas',{exact:true}).click();const kind=row(page,1).getByLabel('Tipo de serie',{exact:true});await kind.focus();await kind.selectOption('warmup');await expect(kind).toBeFocused();await expect(row(page,1).locator('.live-set-options')).toHaveAttribute('open','');
 await live(page).getByRole('button',{name:'Revisar y finalizar',exact:true}).click();await expect(live(page).locator('.live-confirm')).toBeVisible();
 await row(page).getByLabel('Carga (kg)',{exact:true}).fill('25');await expect(live(page).locator('.live-confirm')).toHaveCount(0);expect(await history(page)).toBeNull();
 await live(page).getByRole('button',{name:'Revisar y finalizar',exact:true}).click();await expect(live(page).locator('.live-summary-stats')).toContainText('300 kg');await live(page).getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();expect((await history(page)).sessions[0].items[0].setDetails[0].loadKg).toBe(25);
});

test('fallo de escritura final conserva borrador y reintento guarda un solo registro',async({page})=>{
 await page.addInitScript(()=>{const original=Storage.prototype.setItem;Object.assign(window,{blockTraining:true});Storage.prototype.setItem=function(key,value){if(key==='fitfinder.training.v1'&&(window as unknown as {blockTraining:boolean}).blockTraining)throw new DOMException('quota','QuotaExceededError');original.call(this,key,value);};});
 await manual(page);await begin(page);await row(page).getByRole('button',{name:'Completar serie',exact:true}).click();await live(page).getByRole('button',{name:'Revisar y finalizar',exact:true}).click();await live(page).getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();await expect(live(page).locator('.live-feedback')).toContainText('No se pudo guardar');expect((await state(page)).status).toBe('running');expect(await history(page)).toBeNull();
 await page.evaluate(()=>Object.assign(window,{blockTraining:false}));await live(page).getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();await expect(live(page).locator('.live-success')).toBeVisible();expect((await history(page)).sessions).toHaveLength(1);await page.reload();expect((await history(page)).sessions).toHaveLength(1);
});
