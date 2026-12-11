import { acquireEditor, releaseEditor } from './helpers/write-access';
import { test, expect, type Page } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
const session = (id: string) => ({ id, date: '2026-12-09', name: 'Sesión portable', minutes: 20, notes: 'Comprobación', items: [{ exerciseId: 'ex-01', sets: 2, reps: 10, loadKg: 20.25, setDetails: [{ reps: 10, loadKg: 5, kind: 'warmup' }, { reps: 8, loadKg: 20.25, kind: 'work', rpe: 8, note: 'Exacta' }] }] });
const fixture = () => ({ app: 'fitfinder', version: 2, exportedAt: '2026-12-10T18:00:00Z', favorites: ['ex-01'], routines: [{ id: 'plan', name: 'Plan portable', items: [{ exerciseId: 'ex-01', sets: 3, reps: 10, restSeconds: 90 }] }], training: { version: 1, preferences: null, sessions: [session('portable-a'), session('portable-b')] } });
const upload = async (page: Page, data: unknown) => page.locator('#backup-file').setInputFiles({ name: 'qa.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
const download = async (page: Page, selector = '#backup-export') => { const wait = page.waitForEvent('download'); await page.locator(selector).click(); return JSON.parse(await readFile((await (await wait).path())!, 'utf8')); };
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z'));
  await page.route('https://fonts.googleapis.com/**', r => r.abort()); await page.route('https://fonts.gstatic.com/**', r => r.abort());
});

test('favoritos y nombre de rutina rechazan otra pestaña, conservando el borrador y anunciando el conflicto', async ({ page, context }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('fitfinder.routines.v1')) localStorage.setItem('fitfinder.routines.v1', JSON.stringify([{id:'plan',name:'Plan original',items:[]}])); });
  await page.goto('/#catalog'); const other = await context.newPage(); await other.goto('/#catalog'); await releaseEditor(page); await acquireEditor(other);
  await other.getByRole('button',{name:'Guardar en favoritos: Sentadilla',exact:true}).click(); await releaseEditor(other); await acquireEditor(page);
  await page.getByRole('button',{name:'Guardar en favoritos: Peso muerto rumano',exact:true}).click(); await expect(page.locator('#favorite-feedback')).toContainText('favoritos guardados cambiaron');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.favorites.v1')!))).toEqual(['ex-01']);
  await page.getByRole('navigation').getByRole('link',{name:'Mis rutinas',exact:true}).click(); await other.getByRole('navigation').getByRole('link',{name:'Mis rutinas',exact:true}).click();
  await releaseEditor(page); await acquireEditor(other);
  for (const tab of [page,other]) await tab.getByText('Editar nombre',{exact:true}).click();
  await other.getByLabel('Nombre de la rutina',{exact:true}).fill('Plan remoto'); await other.getByRole('button',{name:'Guardar nombre',exact:true}).click(); await releaseEditor(other); await acquireEditor(page);
  await page.getByLabel('Nombre de la rutina',{exact:true}).fill('Borrador conservado'); await page.getByRole('button',{name:'Guardar nombre',exact:true}).click();
  await expect(page.locator('.routine-local-status')).toContainText('rutinas guardadas cambiaron'); await expect(page.getByLabel('Nombre de la rutina',{exact:true})).toHaveValue('Borrador conservado');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!)[0].name)).toBe('Plan remoto'); await other.close();
});

test('fallo al escribir el punto de confirmación no cambia ningún dominio; el archivo permanece revisable', async ({ page }, info) => {
  await page.goto('/#backups'); await upload(page, fixture());
  await page.evaluate(()=>{const write=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='fitfinder.restore.v1')throw new DOMException('quota','QuotaExceededError');write.call(this,key,value);};});
  await page.locator('#backup-confirm').click(); await expect(page.locator('#backup-status')).toContainText('No se añadió ningún dato'); await expect(page.locator('.backup-preview')).toBeVisible();
  expect(await page.evaluate(()=>['fitfinder.favorites.v1','fitfinder.routines.v1','fitfinder.training.v1','fitfinder.restore.v1'].map(key=>localStorage.getItem(key)))).toEqual([null,null,null,null]);
  if(process.env.FITFINDER_MR2_CAPTURE){await mkdir('docs/portability',{recursive:true});await page.locator('.backup-content').screenshot({path:`docs/portability/rejected-${info.project.name}.png`,animations:'disabled',style:'.site-header,.skip-link{visibility:hidden!important}'});}
});

test('restauración interrumpida conserva todas las colecciones tras recarga y permite reintentar sin red', async ({ page, context }, info) => {
  await page.addInitScript(()=>{const write=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='fitfinder.routines.v1'&&!sessionStorage.getItem('allow-write'))throw new DOMException('quota','QuotaExceededError');write.call(this,key,value);};});
  await page.goto('/#backups'); await upload(page, fixture()); await page.locator('#backup-confirm').click(); await expect(page.locator('#backup-status')).toContainText('falta completar el guardado');
  await page.reload(); const file=await download(page); expect(file.training).toEqual(fixture().training); expect(file.routines[0].name).toBe('Plan portable'); expect(file.favorites).toEqual(['ex-01']);
  await page.locator('.offline-settings>summary').click(); await page.locator('.offline-remove>summary').click(); await expect(page.locator('.offline-delete')).toBeDisabled(); await expect(page.locator('.offline-protection')).toContainText('restauración pendiente'); await page.locator('.offline-prepare').click(); await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});
  await context.setOffline(true);
  try { await page.reload(); await expect(page.locator('.backup-retry')).toBeVisible();
    if(process.env.FITFINDER_MR2_CAPTURE){await mkdir('docs/portability',{recursive:true});await page.locator('.backup-content').screenshot({path:`docs/portability/recovery-${info.project.name}.png`,animations:'disabled',style:'.site-header,.skip-link{visibility:hidden!important}'});}
    await page.evaluate(()=>sessionStorage.setItem('allow-write','1')); await page.locator('.backup-retry').click(); await expect(page.locator('.backup-retry')).toBeHidden();
    expect(await page.evaluate(()=>localStorage.getItem('fitfinder.restore.v1'))).toBeNull(); expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!)[0].name)).toBe('Plan portable');
  } finally { await context.setOffline(false); }
});

test('partes incompletas y mezcladas se rechazan; selección invertida restaura detalles exactos con cancelación', async ({ page }) => {
  const file=fixture(), bundle='qa-bundle';
  const parts=[0,1].map(index=>({app:'fitfinder-parts',version:1,bundle,index,count:2,data:{...file,favorites:index?[]:file.favorites,routines:index?[]:file.routines,training:{...file.training,sessions:[file.training.sessions[index]]}}}));
  const files=(values:unknown[])=>values.map((value,index)=>({name:`parte-${index}.json`,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))}));
  await page.goto('/#backups'); await page.locator('#backup-file').setInputFiles(files([parts[0]])); await expect(page.locator('#backup-status')).toContainText('Faltan partes');
  await page.locator('#backup-file').setInputFiles(files([parts[0],{...parts[1],bundle:'otro'}])); await expect(page.locator('#backup-status')).toContainText('mezcladas');
  await page.locator('#backup-file').setInputFiles(files([...parts].reverse())); await expect(page.locator('.backup-preview')).toBeVisible(); await page.locator('#backup-cancel').click(); expect(await page.evaluate(()=>localStorage.getItem('fitfinder.training.v1'))).toBeNull();
  await page.locator('#backup-file').setInputFiles(files([...parts].reverse())); await page.locator('#backup-confirm').click(); await expect(page.locator('#backup-status')).toContainText('2 sesiones'); const result=await download(page);expect(result.training).toEqual(file.training);
});

test('datos dañados se conservan como originales y no se exportan parcialmente como un respaldo válido', async ({ page }) => {
  await page.addInitScript(()=>localStorage.setItem('fitfinder.routines.v1','{roto'));
  await page.goto('/#backups'); await page.locator('#backup-export').click(); await expect(page.locator('#backup-status')).toContainText('Se bloqueó la copia integral');
  await page.getByText('Conservar datos originales para recuperación',{exact:true}).click(); const raw=await download(page,'.backup-raw'); expect(raw.keys['fitfinder.routines.v1']).toBe('{roto');expect(raw.app).toBe('fitfinder-recovery');
  expect(await page.evaluate(()=>localStorage.getItem('fitfinder.routines.v1'))).toBe('{roto');
});

test('exporta un historial grande en enlaces por partes, sin descartar series ni notas', async ({ page }) => {
  test.setTimeout(90000);
  // Isolated stress fixture held by a test-only storage adapter. It does not
  // claim that the physical browser quota can persist this many bytes.
  await page.addInitScript(() => {
    const item = { exerciseId:'ex-01',sets:50,reps:10,loadKg:20,setDetails:Array.from({length:50},()=>({kind:'work',reps:10,loadKg:20,note:'x'.repeat(300)})) };
    const data = JSON.stringify({version:1,preferences:null,sessions:Array.from({length:1000},(_,i)=>({id:'stress-'+i,date:'2026-12-09',name:'Sesión grande',minutes:30,items:[item]}))});
    const read=Storage.prototype.getItem;Storage.prototype.getItem=function(key){return key==='fitfinder.training.v1'?data:read.call(this,key);};
  });
  await page.goto('/#backups'); await page.locator('#backup-export').click(); await expect(page.locator('.backup-parts a')).toHaveCount(2,{timeout:30000});
  const contents=[];
  for(const link of await page.locator('.backup-parts a').all()) { const event=page.waitForEvent('download');await link.click();contents.push(JSON.parse(await readFile((await (await event).path())!,'utf8'))); }
  expect(contents[0].bundle).toBe(contents[1].bundle);expect(contents.map(part=>part.index)).toEqual([0,1]);
  const sessions=contents.flatMap(part=>part.data.training.sessions);expect(sessions).toHaveLength(1000);expect(sessions[999].id).toBe('stress-999');expect(sessions[999].items[0].setDetails).toHaveLength(50);expect(sessions[999].items[0].setDetails[49].note).toBe('x'.repeat(300));
});
