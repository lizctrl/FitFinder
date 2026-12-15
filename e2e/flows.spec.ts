import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Navegación principal' });
async function createRoutine(page: Page, name = 'Noviembre QA') {
  await page.goto('/#routines');
  await page.getByRole('textbox', { name: 'Crea tu próxima rutina', exact: true }).fill(name);
  await page.getByRole('button', { name: 'Crear rutina', exact: true }).click();
  const routine = page.getByRole('article', { name, exact: true });
  await expect(routine).toBeVisible();
  return routine;
}

test.beforeEach(async ({ page }) => {
  // Keep the suite independent of external font services and provider credentials.
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.route('https://fonts.gstatic.com/**', route => route.abort());
});

test('mapa, controles equivalentes y filtros se sincronizan con teclado', async ({ page }) => {
  await page.goto('/#catalog');
  await page.locator('.muscle-map > summary').click();
  const chest = page.locator('#muscle-map-front').getByRole('button', { name: 'Pecho', exact: true });
  await chest.focus();
  await chest.press('Enter');
  await expect(chest).toBeFocused();
  await expect(chest).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('checkbox', { name: 'Pecho 4 en catálogo', exact: true })).toBeChecked();
  await expect(page.locator('#result-count')).toHaveText('4 ejercicios disponibles');
  await page.getByRole('button', { name: 'Vista posterior', exact: true }).click();
  const glutes = page.locator('#muscle-map-back').getByRole('button', { name: 'Glúteos', exact: true });
  await glutes.press('Space');
  await page.getByRole('checkbox', { name: 'Espalda 4 en catálogo', exact: true }).check();
  await expect(page.locator('#result-count')).toHaveText('11 ejercicios disponibles');
  await expect(page.locator('.muscle-map-status')).toContainText('Pecho, Glúteos, Espalda');
  await page.getByRole('button', { name: 'Limpiar filtros', exact: true }).click();
  await expect(page.locator('#result-count')).toHaveText('30 ejercicios disponibles');
  await expect(page.getByRole('searchbox', { name: 'Buscar por nombre', exact: true })).toBeFocused();
  await expect(page.locator('.muscle-map input:checked')).toHaveCount(0);
});

test('diálogo contiene el foco, carga WebP y devuelve el disparador', async ({ page }) => {
  const originalRequests: string[] = [];
  page.on('request', request => { if (/\/images\/anatomia\/[^/]+\.png$/.test(request.url())) originalRequests.push(request.url()); });
  await page.goto('/#catalog');
  const opener = page.getByRole('button', { name: 'Ver ejercicio destacado: Sentadilla', exact: true });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Sentadilla', exact: true });
  const close = dialog.getByRole('button', { name: 'Cerrar detalle del ejercicio', exact: true });
  await expect(close).toBeFocused();
  await expect.poll(() => dialog.locator('img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect.poll(() => dialog.locator('img').evaluate(img => img.currentSrc)).toMatch(/\/responsive\/sentadilla-v1-\d+\.webp$/);
  await dialog.getByRole('link', { name: 'Ver mis rutinas ↗', exact: true }).press('Tab');
  await expect(dialog.getByRole('button', { name: 'Añadir a mi rutina', exact: true })).toBeFocused();
  await dialog.getByRole('button', { name: 'Añadir a mi rutina', exact: true }).press('Shift+Tab');
  await expect(dialog.getByRole('link', { name: 'Ver mis rutinas ↗', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
  expect(originalRequests).toEqual([]);
});

test('favoritos persisten después de recargar', async ({ page }) => {
  await page.goto('/#catalog');
  await page.getByRole('button', { name: 'Guardar en favoritos: Sentadilla', exact: true }).click();
  await nav(page).getByRole('link', { name: /^Favoritos/ }).click();
  await expect(page.locator('.exercise-card')).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Quitar de favoritos: Sentadilla', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('rutina agrupada conserva prescripción y descarga un PDF', async ({ page }) => {
  let routine = await createRoutine(page);
  await routine.locator('summary').filter({ hasText: 'Crear grupo' }).click();
  await routine.getByRole('combobox', { name: 'Día', exact: true }).selectOption('Lunes');
  await routine.getByRole('textbox', { name: 'Nombre del grupo', exact: true }).fill('Glúteos');
  await routine.getByRole('button', { name: 'Crear grupo', exact: true }).click();
  await page.getByRole('button', { name: 'Sentadilla Piernas', exact: true }).click();
  await routine.getByRole('button', { name: 'Añadir Sentadilla a Lunes · Glúteos en Noviembre QA', exact: true }).click();
  await routine.getByRole('spinbutton', { name: 'Series de Sentadilla', exact: true }).fill('4');
  await routine.getByRole('button', { name: 'Guardar series y repeticiones de Sentadilla', exact: true }).click();
  await page.reload();
  routine = page.getByRole('article', { name: 'Noviembre QA', exact: true });
  await expect(routine.getByRole('heading', { name: 'Lunes · Glúteos', exact: true })).toBeVisible();
  await expect(routine.getByRole('spinbutton', { name: 'Series de Sentadilla', exact: true })).toHaveValue('4');
  await routine.locator('summary').filter({ hasText: 'Descargar PDF' }).click();
  const downloadPromise = page.waitForEvent('download');
  await routine.getByRole('button', { name: 'Descargar rutina', exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  const pdf = await readFile((await download.path())!);
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.length).toBeGreaterThan(1000);
});

test('asistente crea un grupo y conserva un foco útil al confirmar', async ({ page }) => {
  await createRoutine(page);
  await nav(page).getByRole('link', { name: 'Asistente', exact: true }).click();
  await page.getByRole('button', { name: 'Core principiante', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Plancha Core · Peso corporal · Principiante', exact: true }).check();
  await page.getByRole('combobox', { name: 'Rutina', exact: true }).selectOption({ label: 'Noviembre QA' });
  await page.getByRole('combobox', { name: 'Día', exact: true }).selectOption('Viernes');
  await page.getByRole('textbox', { name: 'Nombre del grupo', exact: true }).fill('Core');
  await page.getByRole('button', { name: 'Confirmar y crear grupo', exact: true }).click();
  await expect(page.locator('.assistant-status')).toBeFocused();
  await expect(page.locator('.assistant-status')).toContainText('Grupo creado');
  await nav(page).getByRole('link', { name: 'Mis rutinas', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Viernes · Core', exact: true })).toBeVisible();
});

test('importación comunica errores, permite cancelar y no duplica datos', async ({ page }) => {
  await page.goto('/#routines');
  await page.locator('.backup-panel > summary').click();
  const file = page.locator('#backup-file');
  await file.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{invalid') });
  await expect(file).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('.backup-status')).toHaveText('El archivo no contiene un JSON válido.');
  await expect(page.locator('.backup-preview')).not.toBeVisible();
  const valid = { name: 'valid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'fitfinder', version: 1, exportedAt: '2026-12-09T12:00:00Z', favorites: ['ex-01'], routines: [] })) };
  await file.setInputFiles(valid);
  await expect(page.locator('#backup-preview-title')).toBeFocused();
  await expect(file).not.toHaveAttribute('aria-invalid');
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(file).toBeFocused();
  await file.setInputFiles(valid);
  await page.getByRole('button', { name: 'Añadir respaldo', exact: true }).click();
  await expect(page.locator('.backup-status')).toContainText('1 favorito');
  await file.setInputFiles(valid);
  await expect(page.locator('.backup-counts')).toContainText('Se añadirán 0 favoritos');
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await nav(page).getByRole('link', { name: /^Favoritos/ }).click();
  await expect(page.locator('.exercise-card')).toHaveCount(1);
});

test('editor de propuesta mantiene foco al reordenar, quitar y guardar', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('summary').filter({ hasText: 'Diseña un entrenamiento' }).click();
  await page.getByRole('textbox', { name: 'Qué quieres trabajar', exact: true }).fill('core sin equipo');
  await page.getByRole('button', { name: 'Preparar entrenamiento', exact: true }).click();
  await page.getByRole('button', { name: 'Subir Dead bug', exact: true }).press('Enter');
  await expect(page.getByRole('group', { name: 'Editar Dead bug', exact: true }).locator('strong')).toBeFocused();
  await page.getByRole('button', { name: 'Quitar Dead bug de la propuesta', exact: true }).press('Enter');
  await expect(page.getByRole('button', { name: 'Deshacer último cambio de ejercicios', exact: true })).toBeFocused();
  await expect(page.getByRole('group', { name: 'Editar Plancha', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Nombre del plan', exact: true }).fill('Plan QA');
  await page.getByRole('button', { name: 'Confirmar y guardar plan', exact: true }).click();
  await expect(page.locator('.hub-generation-status')).toBeFocused();
  await expect(page.locator('.hub-generation-status')).toContainText('Plan guardado');
  await nav(page).getByRole('link', { name: 'Mis rutinas', exact: true }).click();
  await expect(page.getByRole('article', { name: 'Plan QA', exact: true })).toBeVisible();
});

test('registro de sesión valida, confirma junto al formulario y persiste', async ({ page }) => {
  const routine = await createRoutine(page);
  await page.getByRole('button', { name: 'Sentadilla Piernas', exact: true }).click();
  await routine.getByRole('button', { name: 'Añadir Sentadilla a Noviembre QA', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Mi espacio', exact: true }).click();
  await page.locator('summary').filter({ hasText: 'Registrar entrenamiento realizado' }).click();
  await page.getByRole('combobox', { name: 'Sesión guardada', exact: true }).selectOption({ label: 'Noviembre QA' });
  await page.getByRole('button', { name: 'Confirmar registro', exact: true }).click();
  await expect(page.locator('.hub-log-status')).toBeFocused();
  await expect(page.locator('.hub-log-status')).toContainText('Marca al menos un ejercicio');
  await page.getByRole('checkbox', { name: 'Sentadilla', exact: true }).check();
  await page.getByRole('button', { name: 'Confirmar registro', exact: true }).click();
  await expect(page.locator('.hub-log-status')).toHaveText('Entrenamiento registrado.');
  await expect(page.locator('.hub-log-status')).toBeFocused();
  await page.reload();
  await expect(page.locator('.hub-progress')).toContainText('1 día con actividad registrada');
});

test('agenda mensual conserva fechas, permite reprogramar y abre el grupo con foco', async ({ page }, info) => {
  let routine = await createRoutine(page, 'Noviembre Agenda QA');
  await routine.locator('summary').filter({ hasText: 'Crear grupo' }).click();
  const create = routine.getByRole('form', { name: 'Crear grupo', exact: true });
  await create.getByLabel('Nombre del grupo', { exact: true }).fill('Glúteos con fecha');
  await create.getByLabel('Fecha (opcional)', { exact: true }).fill('2026-11-02');
  await expect(create.getByRole('combobox', { name: 'Día', exact: true })).toHaveValue('Lunes');
  await create.getByLabel('Nombre del grupo', { exact: true }).fill('');
  await create.getByRole('button', { name: 'Crear grupo', exact: true }).click();
  await expect(routine.locator('.routine-group')).toHaveCount(0);
  expect(await create.getByLabel('Nombre del grupo', { exact: true }).evaluate(input => (input as HTMLInputElement).validity.valueMissing)).toBe(true);
  await create.getByLabel('Nombre del grupo', { exact: true }).fill('Glúteos con fecha');
  await create.getByRole('button', { name: 'Crear grupo', exact: true }).click();
  const agenda = page.getByRole('region', { name: 'Agenda mensual', exact: true });
  await agenda.getByLabel('Mes de la agenda', { exact: true }).fill('2026-11');
  const open = agenda.getByRole('button', { name: 'Abrir Glúteos con fecha de Noviembre Agenda QA, 2 de noviembre de 2026', exact: true });
  await open.click();
  await expect(routine.getByRole('heading', { name: 'Lunes · Glúteos con fecha', exact: true })).toBeFocused();
  await page.getByRole('button', { name: 'Sentadilla Piernas', exact: true }).click();
  await routine.getByRole('button', { name: 'Añadir Sentadilla a Lunes · Glúteos con fecha en Noviembre Agenda QA', exact: true }).click();
  await page.reload();
  routine = page.getByRole('article', { name: 'Noviembre Agenda QA', exact: true });
  await agenda.getByLabel('Mes de la agenda', { exact: true }).fill('2026-11');
  await expect(open).toBeVisible();
  let group = routine.locator('.routine-group');
  await group.locator('summary').filter({ hasText: 'Editar grupo' }).click();
  let edit = group.getByRole('form', { name: 'Editar grupo', exact: true });
  await edit.getByLabel('Fecha (opcional)', { exact: true }).fill('2026-11-04');
  await expect(edit.getByRole('combobox', { name: 'Día', exact: true })).toHaveValue('Miércoles');
  await edit.getByRole('button', { name: 'Guardar grupo', exact: true }).click();
  await expect(routine.getByRole('heading', { name: 'Miércoles · Glúteos con fecha', exact: true })).toBeFocused();
  await agenda.getByRole('button', { name: 'Mes anterior', exact: true }).click();
  await expect(agenda).toContainText('0 grupos programados');
  await agenda.getByRole('button', { name: 'Mes siguiente', exact: true }).click();
  await expect(agenda).toContainText('1 grupo programado');
  await info.attach('agenda-preview', { body: await agenda.screenshot(), contentType: 'image/png' });
  await routine.locator('summary').filter({ hasText: 'Descargar PDF' }).click();
  const downloadPromise = page.waitForEvent('download');
  await routine.getByRole('button', { name: 'Descargar rutina', exact: true }).click();
  const pdf = await downloadPromise;
  const pdfPath = (await pdf.path())!;
  expect((await readFile(pdfPath)).subarray(0, 5).toString()).toBe('%PDF-');
  await info.attach('agenda-pdf', { path: pdfPath, contentType: 'application/pdf' });
  group = routine.locator('.routine-group');
  await group.locator('summary').filter({ hasText: 'Editar grupo' }).click();
  edit = group.getByRole('form', { name: 'Editar grupo', exact: true });
  await edit.getByRole('combobox', { name: 'Día', exact: true }).selectOption('Viernes');
  await edit.getByRole('button', { name: 'Guardar grupo', exact: true }).click();
  await expect(edit.getByRole('status')).toContainText('coincidir con el día');
  await expect(edit.getByRole('status')).toBeFocused();
  await edit.getByRole('button', { name: 'Quitar fecha', exact: true }).click();
  await expect(edit.getByLabel('Fecha (opcional)', { exact: true })).toHaveValue('');
  await edit.getByRole('button', { name: 'Guardar grupo', exact: true }).click();
  await expect(agenda).toContainText('0 grupos programados');
  await page.reload();
  await expect(routine.getByRole('heading', { name: 'Viernes · Glúteos con fecha', exact: true })).toBeVisible();
  await expect(routine.locator('.routine-group-meta')).not.toContainText('noviembre');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Mi espacio respeta la fecha de agenda y distingue planes semanales', async ({ page }, info) => {
  await page.clock.setFixedTime(new Date('2026-12-09T18:00:00Z'));
  const routine = await createRoutine(page, 'Semana QA');
  await page.getByRole('button', { name: 'Sentadilla Piernas', exact: true }).click();
  for (const [name, date] of [['Para hoy', '2026-12-09'], ['Semana pasada', '2026-12-02'], ['Semana futura', '2026-12-16'], ['Semanal', '']] as const) {
    await routine.locator('summary').filter({ hasText: 'Crear grupo' }).click();
    const form = routine.getByRole('form', { name: 'Crear grupo', exact: true });
    await form.getByLabel('Nombre del grupo', { exact: true }).fill(name);
    if (date) await form.getByLabel('Fecha (opcional)', { exact: true }).fill(date);
    else await form.getByRole('combobox', { name: 'Día', exact: true }).selectOption('Miércoles');
    await form.getByRole('button', { name: 'Crear grupo', exact: true }).click();
    await routine.getByRole('button', { name: `Añadir Sentadilla a Miércoles · ${name} en Semana QA`, exact: true }).click();
  }
  await nav(page).getByRole('link', { name: 'Mi espacio', exact: true }).click();
  await expect(page.locator('.hub-today')).toContainText('9 de diciembre de 2026');
  await expect(page.locator('.hub-today')).toContainText('Para hoy');
  await expect(page.locator('.hub-today')).toContainText('Semanal');
  await expect(page.locator('.hub-today')).not.toContainText('Semana pasada');
  await expect(page.locator('.hub-today')).not.toContainText('Semana futura');
  await expect(page.locator('.hub-week')).toContainText('7 de diciembre de 2026');
  await expect(page.locator('.hub-week')).toContainText('13 de diciembre de 2026');
  await expect(page.locator('.hub-week')).toContainText('Semanal (sin fecha, plan semanal)');
  await expect(page.locator('.hub-week')).not.toContainText('Semana pasada');
  await expect(page.locator('.hub-week')).not.toContainText('Semana futura');
  await info.attach('week-preview', { body: await page.locator('.hub-week').screenshot(), contentType: 'image/png' });
  await page.locator('summary').filter({ hasText: 'Registrar entrenamiento realizado' }).click();
  await page.getByRole('combobox', { name: 'Sesión guardada', exact: true }).selectOption({ label: 'Semana QA / Miércoles · Semana futura · 16 de diciembre de 2026' });
  await expect(page.locator('.hub-log-plan')).toContainText('16 de diciembre de 2026');
  await expect(page.locator('.hub-log input[name="date"]')).toHaveValue('2026-12-09');
  await page.getByRole('combobox', { name: 'Sesión guardada', exact: true }).selectOption({ label: 'Semana QA / Miércoles · Semanal' });
  await expect(page.locator('.hub-log-plan')).toBeEmpty();
  await page.reload();
  await expect(page.locator('.hub-today')).toContainText('Para hoy');
  await expect(page.locator('.hub-today')).not.toContainText('Semana pasada');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('historial por ejercicio filtra, pagina, conserva los valores y recarga', async ({ page }, info) => {
  await page.goto('/#home');
  const history = page.locator('.hub-progress');
  await expect(history).toContainText('Registra tu primer entrenamiento');
  await expect(history.locator('table')).not.toBeVisible();
  const sessions = Array.from({ length: 12 }, (_, index) => ({
    id: `history-${index}`, date: `2026-11-${String(index + 1).padStart(2, '0')}`, name: `Sesión QA ${index + 1}`, minutes: 20,
    items: [{ exerciseId: 'ex-01', sets: index % 2 ? 4 : 3, reps: 12, loadKg: index * 2.5 }, ...(index === 11 ? [{ exerciseId: 'ex-18', sets: 2, reps: 30, loadKg: 0 }] : [])],
  }));
  await page.locator('summary').filter({ hasText: 'Privacidad y datos de entrenamiento' }).click();
  await page.locator('.hub-import').setInputFiles({ name: 'sesiones-qa.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 1, preferences: null, sessions })) });
  await page.getByRole('button', { name: 'Añadir perfil y sesiones', exact: true }).click();
  const select = history.getByRole('combobox', { name: 'Ejercicio del historial', exact: true });
  await select.selectOption({ label: 'Sentadilla' });
  await expect(history.locator('tbody tr')).toHaveCount(10);
  await expect(history.locator('caption')).toHaveText('Sentadilla: registros 1 a 10 de 12, más recientes primero.');
  await expect(history.locator('tbody tr').first()).toContainText('12 de noviembre de 2026');
  await expect(history.locator('tbody tr').first().locator('td').nth(3)).toHaveText('27.5');
  await history.getByRole('button', { name: 'Registros anteriores', exact: true }).click();
  await expect(history.locator('tbody tr')).toHaveCount(2);
  await expect(history.locator('caption')).toBeFocused();
  await expect(history.locator('tbody tr').last().locator('td').nth(3)).toHaveText('0');
  await history.getByRole('button', { name: 'Registros más recientes', exact: true }).click();
  await expect(history.locator('caption')).toBeFocused();
  await expect(history.locator('tbody tr')).toHaveCount(10);
  await select.selectOption({ label: 'Plancha' });
  await expect(history.locator('tbody tr')).toHaveCount(1);
  await expect(history.locator('caption')).toContainText('Plancha');
  await expect(history.locator('.hub-history-pages')).not.toBeVisible();
  await info.attach('history-preview', { body: await history.screenshot(), contentType: 'image/png' });
  await page.reload();
  await select.selectOption({ label: 'Sentadilla' });
  await expect(history.locator('caption')).toContainText('de 12');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('corrección de registro permite cancelar, guardar, deshacer y conservar otros ejercicios', async ({ page }, info) => {
  await page.goto('/#home');
  await page.locator('summary').filter({ hasText: 'Privacidad y datos de entrenamiento' }).click();
  const data = { version: 1, preferences: null, sessions: [{ id: 'correction-qa', date: '2026-11-12', name: 'Corrección QA', minutes: 20, items: [{ exerciseId: 'ex-01', sets: 3, reps: 12, loadKg: 0 }, { exerciseId: 'ex-18', sets: 2, reps: 30, loadKg: 0 }] }] };
  await page.locator('.hub-import').setInputFiles({ name: 'correccion-qa.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
  await page.getByRole('button', { name: 'Añadir perfil y sesiones', exact: true }).click();
  const history = page.locator('.hub-progress');
  const select = history.getByRole('combobox', { name: 'Ejercicio del historial', exact: true });
  await select.selectOption({ label: 'Sentadilla' });
  const correct = history.getByRole('button', { name: 'Corregir Sentadilla, 12 de noviembre de 2026, Corrección QA', exact: true });
  const form = history.getByRole('form', { name: 'Corregir registro', exact: true });
  await correct.click();
  await expect(form.getByLabel('Series registradas', { exact: true })).toBeFocused();
  await form.getByLabel('Series registradas', { exact: true }).fill('8');
  await form.getByRole('button', { name: 'Cancelar corrección', exact: true }).click();
  await expect(correct).toBeFocused();
  await expect(history.locator('tbody tr td').nth(1)).toHaveText('3');
  await correct.click();
  await form.getByLabel('Series registradas', { exact: true }).fill('0');
  await form.getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  await expect(form).toBeVisible();
  await expect(history.locator('tbody tr td').nth(1)).toHaveText('3');
  await form.getByLabel('Series registradas', { exact: true }).fill('4');
  await form.getByLabel('Repeticiones registradas', { exact: true }).fill('10');
  await form.getByLabel('Carga registrada en kg', { exact: true }).fill('12.25');
  await info.attach('correction-preview', { body: await form.screenshot(), contentType: 'image/png' });
  await form.getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  await expect(history.locator('.hub-history-correction-status')).toHaveText('Registro corregido.');
  await expect(history.locator('.hub-history-correction-status')).toBeFocused();
  await expect(history.locator('tbody tr td').nth(1)).toHaveText('4');
  await expect(history.locator('tbody tr td').nth(3)).toHaveText('12.25');
  await history.getByRole('button', { name: /Deshacer última corrección/ }).click();
  await expect(history.locator('tbody tr td').nth(1)).toHaveText('3');
  await expect(history.locator('tbody tr td').nth(3)).toHaveText('0');
  await expect(history.locator('.hub-history-correction-status')).toHaveText('Última corrección deshecha.');
  await expect(history.locator('.hub-history-correction-status')).toBeFocused();
  await correct.click();
  await form.getByLabel('Carga registrada en kg', { exact: true }).fill('5.5');
  await form.getByRole('button', { name: 'Guardar corrección', exact: true }).click();
  await page.reload();
  await select.selectOption({ label: 'Sentadilla' });
  await expect(history.locator('tbody tr td').nth(3)).toHaveText('5.5');
  await select.selectOption({ label: 'Plancha' });
  await expect(history.locator('tbody tr td').nth(1)).toHaveText('2');
  await expect(history.locator('tbody tr td').nth(2)).toHaveText('30');
  await expect(history.locator('tbody tr td').nth(3)).toHaveText('0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
