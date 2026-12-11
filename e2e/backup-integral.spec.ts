import { test, expect, type Page } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';
const profile = { goal:'Constancia',level:'Principiante',days:['Lunes'],minutes:30,equipment:['Peso corporal'],focus:'Piernas',precaution:true };
const session = (id:string,date:string,loadKg=20.25) => ({id,date,source:'backup-plan/backup-day',name:'Piernas',minutes:30,items:[{exerciseId:'ex-01',sets:3,reps:10,loadKg}]});
const fixture = () => ({app:'fitfinder',version:2,exportedAt:'2026-12-09T18:00:00Z',favorites:['ex-01'],routines:[{id:'backup-plan',name:'Diciembre respaldo',items:[],groups:[{id:'backup-day',day:'Miércoles',name:'Piernas',scheduledDate:'2026-12-09',items:[{exerciseId:'ex-01',sets:3,reps:10,restSeconds:90}]}]}],training:{version:1,preferences:profile,sessions:[session('backup-1','2026-12-08'),session('backup-2','2026-12-09',0)]}});
const upload = (page:Page,data=fixture()) => page.locator('#backup-file').setInputFiles({name:'integral-qa.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
async function download(page:Page) { const event=page.waitForEvent('download'); await page.locator('#backup-export').click(); return JSON.parse(await readFile((await (await event).path())!,'utf8')); }
async function fonts(page:Page) { await page.route('https://fonts.googleapis.com/**',route=>route.abort()); await page.route('https://fonts.gstatic.com/**',route=>route.abort()); }
test.beforeEach(async({page})=>{ await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z')); await fonts(page); });

test('descarga una copia integral y la restaura en otro contexto con cancelación, perfil, agenda y recarga',async({page,browser},info)=>{
 const data=fixture();
 await page.addInitScript(data=>{localStorage.setItem('fitfinder.favorites.v1',JSON.stringify(data.favorites));localStorage.setItem('fitfinder.routines.v1',JSON.stringify(data.routines));localStorage.setItem('fitfinder.training.v1',JSON.stringify(data.training));},data);
 await page.goto('/#backups'); const exported=await download(page); expect(exported.version).toBe(2); expect(exported.training).toEqual(data.training);
 const restored=await browser.newPage({viewport:page.viewportSize()!,isMobile:info.project.name==='webkit-mobile'});
 try {
  await fonts(restored); await restored.goto(new URL('/#backups',page.url()).href);
  await upload(restored,exported); await expect(restored.locator('.backup-training-counts')).toContainText('Nuevas: 2');
  await restored.locator('#backup-cancel').click(); expect(await restored.evaluate(()=>localStorage.getItem('fitfinder.training.v1'))).toBeNull();
  await upload(restored,exported);
  if(process.env.FITFINDER_BACKUP_CAPTURE){await mkdir('docs/backup',{recursive:true});await restored.locator('.backup-preview').screenshot({path:`docs/backup/preview-${info.project.name}.png`,animations:'disabled',style:'.site-header{visibility:hidden!important}'});}
  await restored.locator('#backup-confirm').click(); await expect(restored.locator('#backup-status')).toContainText('2 sesiones'); await expect(restored.locator('.hub-profile input[name="precaution"]')).toBeChecked();
  await restored.reload();
  const stored=await restored.evaluate(()=>({training:JSON.parse(localStorage.getItem('fitfinder.training.v1')!),routines:JSON.parse(localStorage.getItem('fitfinder.routines.v1')!),favorites:JSON.parse(localStorage.getItem('fitfinder.favorites.v1')!)}));
  expect(stored.training).toEqual(data.training);expect(stored.routines[0].id).toBe(data.routines[0].id);expect(stored.favorites).toEqual(['ex-01']);expect(stored.routines[0].groups[0].scheduledDate).toBe('2026-12-09');expect(stored.routines[0].groups[0].items[0].restSeconds).toBe(90);
  await restored.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Mis rutinas',exact:true}).click();
  await expect(restored.locator('.routine-calendar-entry')).toContainText('1 sesión realizada');
  await restored.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Mi espacio',exact:true}).click();
  await expect(restored.locator('.ff-progress [data-metric="sessions"]>strong')).toHaveText('2');
  await restored.locator('summary').filter({hasText:'Tu perfil de entrenamiento'}).click(); await expect(restored.locator('.hub-profile input[name="precaution"]')).toBeChecked();
  await expect.poll(()=>restored.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }finally{await restored.close();}
});

test('vista previa anuncia conflictos; conserva correcciones y perfil, reimporta sin duplicar y permite deshacer',async({page})=>{
 await page.addInitScript(data=>localStorage.setItem('fitfinder.training.v1',JSON.stringify({version:1,preferences:{...data.training.preferences,goal:'Fuerza general'},sessions:[{...data.training.sessions[0],items:[{exerciseId:'ex-01',sets:4,reps:8,loadKg:30}]}]})),fixture());
 await page.goto('/#backups');await upload(page);await expect(page.locator('.backup-training-counts')).toContainText('Con diferencias: 1');await expect(page.locator('.backup-training-counts')).toContainText('Tu perfil actual se conservará');await page.locator('#backup-confirm').click();
 await upload(page);await expect(page.locator('.backup-training-counts')).toContainText('Nuevas: 0');await page.locator('#backup-confirm').click();
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.training.v1')!));expect(stored.sessions.length).toBe(2);expect(stored.sessions[0].items[0].loadKg).toBe(30);expect(stored.preferences.goal).toBe('Fuerza general');
 await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Mi espacio',exact:true}).click();
 const history=page.locator('.hub-progress');await history.getByRole('button',{name:'Corregir Sentadilla, 9 de diciembre de 2026, Piernas',exact:true}).click();
 const form=history.getByRole('form',{name:'Corregir registro',exact:true});await form.getByLabel('Carga registrada en kg',{exact:true}).fill('5.5');await form.getByRole('button',{name:'Guardar corrección',exact:true}).click();await history.getByRole('button',{name:/Deshacer última corrección/}).click();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.training.v1')!).sessions.find((s:{id:string})=>s.id==='backup-2').items[0].loadKg)).toBe(0);
});

test('archivo inválido y entrenamiento ilegible bloquean cambios; no exporta historial vacío por error',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('fitfinder.training.v1','{broken'));
 await page.goto('/#backups');const bad=fixture();bad.training.sessions[0].items[0].loadKg=-1;await upload(page,bad);await expect(page.locator('#backup-file')).toHaveAttribute('aria-invalid','true');await expect(page.locator('.backup-preview')).toBeHidden();
 await upload(page);await page.locator('#backup-confirm').click();await expect(page.locator('#backup-status')).toContainText('No se añadió ningún dato');expect(await page.evaluate(()=>localStorage.getItem('fitfinder.favorites.v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('fitfinder.training.v1'))).toBe('{broken');
 await page.locator('#backup-export').click();await expect(page.locator('#backup-status')).toContainText('Se bloqueó la copia integral');
});

test('el límite combinado de sesiones se revisa antes de añadir favoritos o rutinas',async({page})=>{
 await page.addInitScript(data=>localStorage.setItem('fitfinder.training.v1',JSON.stringify({version:1,preferences:null,sessions:Array.from({length:1000},(_,i)=>({...data.training.sessions[0],id:`existing-${i}`}))})),fixture());
 await page.goto('/#backups');await upload(page);await page.locator('#backup-confirm').click();await expect(page.locator('#backup-status')).toContainText('1000 sesiones');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.training.v1')!).sessions.length)).toBe(1000);expect(await page.evaluate(()=>localStorage.getItem('fitfinder.favorites.v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('fitfinder.routines.v1'))).toBeNull();
});

test('fallo posterior al commit conserva el conjunto completo y se recupera al recargar',async({page})=>{
 await page.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='fitfinder.training.v1' && !sessionStorage.getItem('allow-materialize'))throw new DOMException('quota','QuotaExceededError');original.call(this,key,value);};});
 await page.goto('/#backups');await upload(page);await page.locator('#backup-confirm').click();await expect(page.locator('#backup-status')).toContainText('falta completar el guardado');
 expect(await page.evaluate(()=>localStorage.getItem('fitfinder.training.v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('fitfinder.restore.v1'))).not.toBeNull();
 const exported=await download(page);expect(exported.training.sessions.length).toBe(2);expect(exported.routines.length).toBe(1);expect(exported.favorites).toEqual(['ex-01']);
 await page.reload();await expect(page.locator('.backup-retry')).toBeVisible();const again=await download(page);expect(again.training).toEqual(exported.training);
 await page.evaluate(()=>sessionStorage.setItem('allow-materialize','1'));await page.locator('.backup-retry').click();expect(await page.evaluate(()=>localStorage.getItem('fitfinder.restore.v1'))).toBeNull();
 await page.reload();const restored=await download(page);expect(restored.training).toEqual(exported.training);
});


test('el límite combinado de rutinas bloquea también la importación del entrenamiento antes de escribir',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('fitfinder.routines.v1',JSON.stringify(Array.from({length:100},(_,i)=>({id:`existing-${i}`,name:`Plan ${i}`,items:[]})))));
 await page.goto('/#backups');await upload(page);await page.locator('#backup-confirm').click();await expect(page.locator('#backup-status')).toContainText('100 rutinas');
 expect(await page.evaluate(()=>localStorage.getItem('fitfinder.training.v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('fitfinder.favorites.v1'))).toBeNull();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!).length)).toBe(100);
});
