import { test, expect, type Page } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
import { acquireEditor, releaseEditor } from './helpers/write-access';
const access = (page: Page) => page.getByRole('button', {name:'Gestionar edición entre pestañas',exact:true});
const panel = (page: Page) => page.getByRole('dialog', {name:'Edición entre pestañas',exact:true});
const name = (page: Page) => page.getByRole('textbox',{name:'Crea tu próxima rutina',exact:true});
const create = (page: Page) => page.getByRole('button',{name:'Crear rutina',exact:true}).click();
async function observe(page: Page) { await expect(access(page)).not.toHaveAttribute('data-write-state','checking'); }
async function openAccess(page: Page) { await access(page).click(); await expect(panel(page)).toBeVisible(); }
async function request(page: Page) { await openAccess(page); await panel(page).getByRole('button',{name:'Solicitar edición',exact:true}).click(); }
async function download(page: Page) { const event=page.waitForEvent('download');await page.locator('#backup-export').click();return JSON.parse(await readFile((await(await event).path())!,'utf8')); }
const backup = { app:'fitfinder',version:2,exportedAt:'2026-12-11T12:00:00Z',favorites:['ex-01'],routines:[{id:'imported',name:'Importado',items:[]}],training:{version:1,preferences:null,sessions:[]} };
test.beforeEach(async({page})=>{ await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.route('https://fonts.gstatic.com/**',r=>r.abort()); });

test('dos aperturas y guardados simultáneos conceden exactamente una pestaña editora',async({page,context},info)=>{
 const other=await context.newPage(); await Promise.all([page.goto('/#routines'),other.goto('/#routines')]); await Promise.all([observe(page),observe(other)]);
 const states=await Promise.all([access(page).getAttribute('data-write-state'),access(other).getAttribute('data-write-state')]);expect(states.sort()).toEqual(['editing','readonly']);
 const owner=await access(page).getAttribute('data-write-state')==='editing'?page:other,reader=owner===page?other:page;
 await name(owner).fill('Plan del editor');await name(reader).fill('Borrador del lector');
 await Promise.all([create(owner),create(reader)]);
 expect(await owner.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!).map((routine:{name:string})=>routine.name))).toEqual(['Plan del editor']);
 await expect(name(reader)).toHaveValue('Borrador del lector');await expect(reader.locator('.routine-status')).toContainText('Solo consulta');
 expect(await owner.evaluate(async()=> (await navigator.locks.query()).held?.filter(lock=>lock.name==='fitfinder-data-writer-v1').length)).toBe(1);
 if(process.env.FITFINDER_LOCK_CAPTURE){await mkdir('docs/write-access',{recursive:true});await openAccess(reader);await panel(reader).screenshot({path:`docs/write-access/readonly-${info.project.name}.png`,animations:'disabled'});}
 await other.close();
});

test('espera cancelable no roba edición, conserva campos y permite traspaso explícito sin mezclar datos',async({page,context})=>{
 await page.goto('/#routines');await observe(page);const reader=await context.newPage();await reader.goto('/#routines');await observe(reader);await name(reader).fill('Mi borrador');
 await request(reader);await expect(access(reader)).toHaveAttribute('data-write-state','waiting');await expect(access(page)).toHaveAttribute('data-write-state','editing');
 await panel(reader).getByRole('button',{name:'Cancelar espera',exact:true}).click();await expect(access(reader)).toHaveAttribute('data-write-state','readonly');await panel(reader).getByRole('button',{name:'Cerrar',exact:true}).click();
 await name(page).fill('Cambio previo');await create(page);await request(reader);await releaseEditor(page);await expect(access(reader)).toHaveAttribute('data-write-state','editing');await panel(reader).getByRole('button',{name:'Cerrar',exact:true}).click();
 await expect(name(reader)).toHaveValue('Mi borrador');await create(reader);await expect(reader.locator('.routine-status')).toContainText('rutinas guardadas cambiaron');
 expect(await reader.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!).length)).toBe(1);
 await openAccess(reader);await panel(reader).getByText('Cargar datos actuales',{exact:true}).click();await panel(reader).getByRole('button',{name:'Confirmar recarga',exact:true}).click();await observe(reader);await expect(access(reader)).toHaveAttribute('data-write-state','editing');
 await name(reader).fill('Plan nuevo');await create(reader);expect(await reader.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!).length)).toBe(2);await reader.close();
});

test('cerrar la pestaña editora libera la espera y el lector conserva consultas y respaldo',async({page,context})=>{
 await page.goto('/#routines');await observe(page);await name(page).fill('Guardado');await create(page);
 const reader=await context.newPage();await reader.goto('/#backups');await observe(reader);const file=await download(reader);expect(file.routines[0].name).toBe('Guardado');
 await request(reader);await page.close();await expect(access(reader)).toHaveAttribute('data-write-state','editing');await panel(reader).getByRole('button',{name:'Cerrar',exact:true}).click();
 await reader.getByRole('navigation').getByRole('link',{name:'Mis rutinas',exact:true}).click();await name(reader).fill('Después del cierre');await create(reader);expect(await reader.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!).length)).toBe(2);await reader.close();
});

test('sin Web Locks el guardado y la restauración fallan cerrados pero el respaldo sigue disponible',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'locks',{value:undefined,configurable:true});localStorage.setItem('fitfinder.routines.v1',JSON.stringify([{id:'safe',name:'Original',items:[]}]))});
 await page.goto('/#routines');await expect(access(page)).toHaveAttribute('data-write-state','unavailable');await name(page).fill('No guardar');await create(page);await expect(page.locator('.routine-status')).toContainText('guardado está bloqueado');
 await openAccess(page);await panel(page).getByRole('link',{name:'Respaldar datos de esta visita',exact:true}).click();const exported=await download(page);expect(exported.routines[0].name).toBe('Original');
 await page.locator('#backup-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await page.locator('#backup-confirm').click();await expect(page.locator('#backup-status')).toContainText('No se añadió ningún dato');
 expect(await page.evaluate(()=>localStorage.getItem('fitfinder.restore.v1'))).toBeNull();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!)[0].name)).toBe('Original');
});

test('un lector no materializa ni borra un journal pendiente; el nuevo editor puede recuperarlo',async({page,context})=>{
 await page.addInitScript(()=>{const write=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='fitfinder.routines.v1'&&!sessionStorage.getItem('recover'))throw new DOMException('quota','QuotaExceededError');write.call(this,key,value);};});
 await page.goto('/#backups');await page.locator('#backup-file').setInputFiles({name:'pending.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await page.locator('#backup-confirm').click();await expect(page.locator('#backup-status')).toContainText('falta completar');
 const before=await page.evaluate(()=>localStorage.getItem('fitfinder.restore.v1'));const reader=await context.newPage();await reader.goto('/#backups');await observe(reader);await reader.locator('.backup-retry').click();await expect(reader.locator('#backup-status')).toContainText('Solo consulta');expect(await reader.evaluate(()=>localStorage.getItem('fitfinder.restore.v1'))).toBe(before);
 const file=await download(reader);expect(file.routines[0].name).toBe('Importado');await acquireEditorAfterRelease();
 async function acquireEditorAfterRelease(){await releaseEditor(page);await acquireEditor(reader);await reader.locator('.backup-retry').click();expect(await reader.evaluate(()=>localStorage.getItem('fitfinder.restore.v1'))).toBeNull();}
 await reader.close();
});

test('sin red mantiene una sola editora y permite liberar, esperar y adquirir sin servicios externos',async({page,context})=>{
 await page.goto('/#backups');await observe(page);await page.locator('.offline-settings>summary').click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});
 await context.setOffline(true);const reader=await context.newPage();
 try{await reader.goto('/#routines');await observe(reader);await expect(access(reader)).toHaveAttribute('data-write-state','readonly');await request(reader);await releaseEditor(page);await expect(access(reader)).toHaveAttribute('data-write-state','editing');await panel(reader).getByRole('button',{name:'Cerrar',exact:true}).click();await name(reader).fill('Plan offline');await create(reader);expect(await reader.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!)[0].name)).toBe('Plan offline');}finally{await context.setOffline(false);await reader.close();}
});

test('diálogo y cabecera conservan teclado, foco y reflujo a 320 px con alto contraste',async({page},info)=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await page.goto('/#live-workout');await observe(page);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await access(page).focus();await access(page).press('Enter');await expect(panel(page)).toBeVisible();
 const release=panel(page).getByRole('button',{name:'Liberar edición',exact:true});expect((await release.boundingBox())!.height).toBeGreaterThanOrEqual(44);
 await release.focus();await release.press('Enter');await expect(panel(page).getByRole('button',{name:'Solicitar edición',exact:true})).toBeFocused();
 if(process.env.FITFINDER_LOCK_CAPTURE){await mkdir('docs/write-access',{recursive:true});await panel(page).screenshot({path:`docs/write-access/contrast-${info.project.name}.png`,animations:'disabled'});}
 await panel(page).press('Escape');await expect(access(page)).toBeFocused();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('abrir Live como lector no interrumpe la sesión; traspasar edición exige revisar revisiones antiguas',async({page,context})=>{
 await page.goto('/#live-workout');await observe(page);await page.getByLabel('Nombre del entrenamiento',{exact:true}).fill('Sesión protegida');await page.locator('.live-choices input[value="ex-01"]').check();await page.getByRole('button',{name:'Preparar sesión',exact:true}).click();await page.getByRole('button',{name:'Comenzar entrenamiento',exact:true}).click();await expect(page.locator('.live-state')).toHaveText('En curso');
 const before=await page.evaluate(()=>localStorage.getItem('fitfinder.live.v1'));
 const reader=await context.newPage();await reader.goto('/#live-workout');await observe(reader);await expect(reader.locator('.live-state')).toHaveText('En curso');expect(await reader.evaluate(()=>localStorage.getItem('fitfinder.live.v1'))).toBe(before);
 await reader.locator('.live-set').first().getByRole('button',{name:'Completar serie',exact:true}).click();await expect(reader.locator('.live-feedback')).toContainText('Solo consulta');expect(await reader.evaluate(()=>localStorage.getItem('fitfinder.live.v1'))).toBe(before);
 await page.locator('.live-set').first().getByRole('button',{name:'Completar serie',exact:true}).click();const saved=await page.evaluate(()=>localStorage.getItem('fitfinder.live.v1'));
 await releaseEditor(page);await acquireEditor(reader);
 for(let i=0;i<2;i++){await reader.locator('.live-set').first().getByRole('button',{name:'Completar serie',exact:true}).click();await expect(reader.locator('.live-feedback')).toContainText('Recarga');expect(await reader.evaluate(()=>localStorage.getItem('fitfinder.live.v1'))).toBe(saved);}
 await reader.close();
});

test('el historial opcional del asistente tampoco sobrescribe consultas después de traspasar edición',async({page,context})=>{
 await page.goto('/#assistant');await observe(page);const reader=await context.newPage();await reader.goto('/#assistant');await observe(reader);
 await page.locator('.assistant-consent').check();await page.locator('.assistant-search input').fill('core');await page.getByRole('button',{name:'Encontrar ejercicios',exact:true}).click();
 const before=await page.evaluate(()=>localStorage.getItem('fitfinder.assistant-history.v1'));expect(JSON.parse(before!)).toEqual(['core']);
 await releaseEditor(page);await acquireEditor(reader);await reader.locator('.assistant-consent').check();await expect(reader.locator('.assistant-status')).toContainText('historial del asistente cambió');
 await reader.locator('.assistant-search input').fill('piernas');await reader.getByRole('button',{name:'Encontrar ejercicios',exact:true}).click();await expect(reader.locator('.assistant-status')).toContainText('historial del asistente cambió');await reader.getByRole('button',{name:'Borrar historial',exact:true}).click();expect(await reader.evaluate(()=>localStorage.getItem('fitfinder.assistant-history.v1'))).toBe(before);await reader.close();
});
