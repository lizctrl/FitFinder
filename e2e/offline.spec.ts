import {test,expect,type Page} from '@playwright/test';
import {readFile,mkdir} from 'node:fs/promises';
import {offlineServer} from './helpers/offline-server';
const panel=(p:Page)=>p.locator('.offline-content');
async function settings(page:Page,base=''){
 await page.goto(base+'/#backups');if(await page.locator('.offline-settings').getAttribute('open')!==null)await page.locator('.offline-settings>summary').click();await page.locator('.offline-settings>summary').click();await expect(panel(page).locator('.offline-prepare')).toBeVisible();
}
async function prepare(page:Page){await panel(page).locator('.offline-prepare').click();await expect(panel(page).locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);}
async function capture(page:Page,name:string,project:string){if(!process.env.FITFINDER_OFFLINE_CAPTURE)return;await mkdir('docs/offline',{recursive:true});await page.locator('.offline-settings').evaluate(el=>el.scrollIntoView({block:'start'}));await page.screenshot({path:`docs/offline/${name}-${project}.png`,animations:'disabled'});}
const fixture={favorites:['ex-01'],routines:[{id:'offline-plan',name:'Diciembre',items:[],groups:[{id:'offline-day',name:'Piernas',day:'Jueves',scheduledDate:'2026-12-10',items:[{exerciseId:'ex-01',sets:2,reps:8,restSeconds:90}]}]}]};
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-12-10T18:00:00Z'));await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.route('https://fonts.gstatic.com/**',r=>r.abort());});

test('preparación opcional permite nueva apertura y entrenamiento restaurado completamente sin red',async({page,context},info)=>{
 await page.addInitScript(value=>{if(!localStorage.getItem('offline-seeded')){localStorage.setItem('fitfinder.favorites.v1',JSON.stringify(value.favorites));localStorage.setItem('fitfinder.routines.v1',JSON.stringify(value.routines));localStorage.setItem('offline-seeded','1');}},fixture);
 await settings(page);expect(await page.evaluate(()=>navigator.serviceWorker.getRegistrations().then(regs=>regs.length))).toBe(0);
 await prepare(page);await capture(page,'ready',info.project.name);
 await page.goto('/#live-workout');await page.getByLabel('Entrenamiento guardado para iniciar',{exact:true}).selectOption('offline-plan/offline-day');await page.getByRole('button',{name:'Preparar sesión',exact:true}).click();await page.getByRole('button',{name:'Comenzar entrenamiento',exact:true}).click();
 const row=page.locator('.live-set').first();await row.getByLabel('Carga (kg)',{exact:true}).fill('25');await row.getByRole('button',{name:'Completar serie',exact:true}).click();const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.live.v1')!).id);
 await context.setOffline(true);
 try{
  const reload=await page.reload();expect(reload!.fromServiceWorker()).toBe(true);await expect(page.locator('.live-state')).toHaveText('Interrumpido');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.live.v1')!).id)).toBe(id);
  await page.getByRole('button',{name:'Recuperar y continuar',exact:true}).click();await page.getByRole('button',{name:'Revisar y finalizar',exact:true}).click();await page.getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();await expect(page.locator('.live-success')).toBeVisible();
  await page.goto('/#home');await expect(page.locator('.ff-progress [data-metric="sessions"]>strong')).toHaveText('1');await expect(page.locator('.ff-progress [data-metric="volumeKg"]>strong')).toHaveText('200');await expect(page.locator('.body-intelligence')).toBeVisible();
  await settings(page);await expect(panel(page).locator('.offline-connection')).toContainText('Sin conexión');const event=page.waitForEvent('download');await page.locator('#backup-export').click();const copy=JSON.parse(await readFile((await(await event).path())!,'utf8'));expect(copy.training.sessions).toHaveLength(1);expect(copy.training.sessions[0].items[0].setDetails[0].loadKg).toBe(25);await capture(page,'offline',info.project.name);
  const fresh=await context.newPage();try{const response=await fresh.goto(new URL('/#catalog',page.url()).href);expect(response!.fromServiceWorker()).toBe(true);await expect(fresh.locator('.exercise-card')).toHaveCount(20);await expect.poll(()=>fresh.locator('.hero img').evaluate(img=>(img as HTMLImageElement).naturalWidth>0)).toBe(true);await fresh.getByRole('button',{name:'Ver ejercicio destacado: Sentadilla',exact:true}).click();await expect(fresh.getByRole('dialog',{name:'Sentadilla',exact:true})).toBeVisible();await fresh.getByRole('button',{name:'Cerrar detalle del ejercicio',exact:true}).click();await fresh.goto(new URL('/#routines',page.url()).href);await expect(fresh.locator('.routine-calendar-entry')).toContainText('1 sesión realizada');}finally{await fresh.close();}
 }finally{await context.setOffline(false);}
});

test('actualización real espera al cierre de sesión y otras pestañas; activa por confirmación sin perder datos',async({page,context},info)=>{
 const server=await offlineServer();try{
  await settings(page,server.url);await prepare(page);await expect(panel(page).locator('.offline-state')).toContainText('0000000000000001');
  await page.goto(server.url+'/#live-workout');await page.getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true}).check();await page.getByRole('button',{name:'Preparar sesión',exact:true}).click();
  const raw=await page.evaluate(()=>localStorage.getItem('fitfinder.live.v1'));
  server.next();await settings(page,server.url);await panel(page).locator('.offline-check').click();await expect(panel(page).locator('.offline-update')).toBeVisible({timeout:25000});await expect(panel(page).locator('.offline-update')).toBeDisabled();expect(await page.evaluate(()=>localStorage.getItem('fitfinder.live.v1'))).toBe(raw);
  await capture(page,'protected-update',info.project.name);
  await page.goto(server.url+'/#live-workout');await page.getByText('Cancelar entrenamiento',{exact:true}).click();await page.getByRole('button',{name:'Confirmar cancelación',exact:true}).click();
  await settings(page,server.url);await expect(panel(page).locator('.offline-update')).toBeEnabled();const other=await context.newPage();await other.goto(server.url+'/#catalog');await panel(page).locator('.offline-update').click();await expect(panel(page).locator('.offline-state')).toContainText('Cierra las otras pestañas');await other.close();
  const cancelled=await page.evaluate(()=>localStorage.getItem('fitfinder.live.v1'));const loaded=page.waitForEvent('load');await panel(page).locator('.offline-update').click();await loaded;await page.locator('.offline-settings>summary').click();await expect(panel(page).locator('.offline-state')).toContainText('0000000000000002');expect(await page.evaluate(()=>localStorage.getItem('fitfinder.live.v1'))).toBe(cancelled);await expect(panel(page).locator('.offline-update')).toBeHidden();
 }finally{await server.close();}
});

test('detecta descarga incompleta, repara y elimina solo archivos estáticos; nunca almacena APIs privadas',async({page,context},info)=>{
 await page.addInitScript(value=>{if(!localStorage.getItem('privacy-seeded')){localStorage.setItem('privacy-seeded','1');localStorage.setItem('fitfinder.favorites.v1',JSON.stringify(value.favorites));localStorage.setItem('fitfinder.routines.v1',JSON.stringify(value.routines));localStorage.setItem('fitfinder.training.v1',JSON.stringify({version:1,preferences:null,sessions:[{id:'private-qa',date:'2026-12-09',name:'QA',minutes:30,items:[{exerciseId:'ex-01',sets:1,reps:8,loadKg:25}]}]}));}},fixture);
 const server=await offlineServer();try{
  await settings(page,server.url);await prepare(page);
  const saved=await page.evaluate(()=>['fitfinder.training.v1','fitfinder.routines.v1','fitfinder.favorites.v1'].map(key=>localStorage.getItem(key)));
  expect(await page.evaluate(()=>fetch('/api/private').then(r=>r.json()))).toEqual({note:'PRIVATE_QA_ONLY'});
  const cacheInfo=await page.evaluate(async()=>{const names=(await caches.keys()).filter(k=>k.startsWith('fitfinder-offline-'));const urls=(await Promise.all(names.map(async n=>(await(await caches.open(n)).keys()).map(r=>r.url)))).flat();const cache=await caches.open(names[0]);await cache.delete(urls.find(url=>url.includes('/assets/live-workout-'))!);localStorage.setItem('offline-private-marker','PRIVATE_QA_ONLY');return urls;});
  expect(cacheInfo.every(url=>!url.includes('/api/')&&!url.endsWith('.png')&&!/routine-pdf|html2canvas|purify/.test(url))).toBe(true);
  await settings(page,server.url);await expect(panel(page).locator('.offline-state')).toContainText('incompleta');await prepare(page);await capture(page,'repaired',info.project.name);
  await panel(page).locator('.offline-remove>summary').click();await panel(page).locator('.offline-delete').click();await expect(panel(page).locator('.offline-state')).toContainText('Descarga eliminada');expect(await page.evaluate(()=>localStorage.getItem('offline-private-marker'))).toBe('PRIVATE_QA_ONLY');await page.evaluate(()=>fetch('/favicon.svg').then(r=>r.text()));expect(await page.evaluate(()=>caches.keys().then(names=>names.filter(n=>n.startsWith('fitfinder-offline-')).length))).toBe(0);
  await page.reload();expect(await page.evaluate(()=>['fitfinder.training.v1','fitfinder.routines.v1','fitfinder.favorites.v1'].map(key=>localStorage.getItem(key)))).toEqual(saved);expect(await page.evaluate(()=>navigator.serviceWorker.getRegistrations().then(regs=>regs.length))).toBe(0);expect(await page.evaluate(()=>caches.keys().then(names=>names.filter(n=>n.startsWith('fitfinder-offline-')).length))).toBe(0);
  await context.setOffline(true);try{expect(await page.evaluate(()=>fetch('/api/private').then(()=>true).catch(()=>false))).toBe(false);}finally{await context.setOffline(false);}
 }finally{await server.close();}
});

test('panel a 320 px ofrece teclado y alto contraste y protege datos ilegibles',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('fitfinder.live.v1','{broken'));await page.setViewportSize({width:320,height:800});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await settings(page);await prepare(page);await panel(page).locator('.offline-remove>summary').click();await expect(panel(page).locator('.offline-delete')).toBeDisabled();await expect(panel(page).locator('.offline-protection')).toContainText('protegidos');await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const control=panel(page).locator('.offline-check');await control.focus();await expect(control).toBeFocused();expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);expect(await page.evaluate(()=>localStorage.getItem('fitfinder.live.v1'))).toBe('{broken');
});
