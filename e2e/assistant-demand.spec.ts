import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const nav = (page: Page) => page.getByRole('navigation', { name: 'Navegación principal' });
const snapshot = (page: Page) => page.evaluate(() => Object.fromEntries(['fitfinder.favorites.v1','fitfinder.routines.v1','fitfinder.training.v1','fitfinder.live.v1','fitfinder.assistant-history.v1'].map(key=>[key,localStorage.getItem(key)])));
test.beforeAll(async()=>{await mkdir('docs/assistant-demand',{recursive:true});});
test('catálogo no carga ni lee el asistente; entrar conserva historial y borrador entre vistas', async ({ page }, info) => {
 await page.addInitScript(()=>{localStorage.setItem('fitfinder.assistant-history.v1','["Core principiante"]');const original=Storage.prototype.getItem;(window as unknown as { historyReads:number }).historyReads=0;Storage.prototype.getItem=function(key){if(key==='fitfinder.assistant-history.v1')(window as unknown as { historyReads:number }).historyReads++;return original.call(this,key);};});
 const requests:string[]=[];page.on('request',r=>requests.push(r.url()));await page.goto('/#catalog');await page.waitForLoadState('networkidle');
 expect(requests.filter(url=>/\/assets\/assistant-panel-/.test(url))).toEqual([]);expect(await page.evaluate(()=>(window as unknown as {historyReads:number}).historyReads)).toBe(0);const before=await snapshot(page);
 await nav(page).getByRole('link',{name:'Asistente',exact:true}).click();const input=page.locator('.assistant-search input');await expect(input).toBeFocused();await expect(page.locator('.assistant-history')).toContainText('Core principiante');expect(await snapshot(page)).toEqual(before);
 await input.fill('Borrador sintético');await nav(page).getByRole('link',{name:'Explorar',exact:true}).click();await nav(page).getByRole('link',{name:'Asistente',exact:true}).click();await expect(input).toHaveValue('Borrador sintético');await expect(page.locator('.assistant-search')).toHaveCount(1);expect(requests.filter(url=>/\/assets\/assistant-panel-/.test(url))).toHaveLength(1);expect(await snapshot(page)).toEqual(before);
 await page.screenshot({path:`docs/assistant-demand/ready-${info.project.name}.jpg`,type:'jpeg',quality:90});
});
test('carga demorada no roba foco al salir ni aplica navegación antigua', async ({page},info)=>{
 let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);await page.route('**/assets/assistant-panel-*.js',async route=>{await gate;await route.continue();});
 try{
  await page.goto('/#catalog');const before=await snapshot(page);await nav(page).getByRole('link',{name:'Asistente',exact:true}).click();await expect(page.locator('#assistant-content')).toHaveAttribute('aria-busy','true');await expect(page.getByText('Cargando el asistente…',{exact:true})).toBeVisible();await page.screenshot({path:`docs/assistant-demand/loading-${info.project.name}.jpg`,type:'jpeg',quality:90});
  await nav(page).getByRole('link',{name:'Mi espacio',exact:true}).click();await expect(page.locator('#hub-title')).toBeFocused();release();await expect(page.locator('#assistant-content')).toHaveAttribute('aria-busy','false');await expect(page.locator('#hub-title')).toBeFocused();await expect(page.locator('#assistant')).toBeHidden();expect(await snapshot(page)).toEqual(before);
  await nav(page).getByRole('link',{name:'Asistente',exact:true}).click();await expect(page.locator('.assistant-search input')).toBeFocused();
 }finally{release();}
});
test('fallo de carga permite reintentar sin perder datos ni recargar la página',async({page},info)=>{
 let first=true;await page.route('**/assets/assistant-panel-*.js',route=>{if(first){first=false;return route.abort();}return route.continue();});await page.goto('/#catalog');const before=await snapshot(page);await nav(page).getByRole('link',{name:'Asistente',exact:true}).click();const retry=page.getByRole('button',{name:'Reintentar carga del asistente',exact:true});await expect(retry).toBeVisible();await expect(page.locator('#assistant-content')).toContainText('Tus datos no cambiaron');await page.screenshot({path:`docs/assistant-demand/error-${info.project.name}.jpg`,type:'jpeg',quality:90});expect(await snapshot(page)).toEqual(before);
 await retry.press('Enter');await expect(page.locator('.assistant-search input')).toBeFocused();expect(await snapshot(page)).toEqual(before);
});
test('entrada directa sin conexión y búsqueda mantienen lectura a 320 px',async({page,context},info)=>{
 await page.goto('/#backups');await page.locator('.offline-settings>summary').click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);const before=await snapshot(page);await context.setOffline(true);
 try{
  await page.setViewportSize({width:320,height:760});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await page.goto('/#assistant');await page.reload();await expect(page.locator('.assistant-search input')).toBeVisible();await page.locator('.assistant-search input').press('ArrowLeft');await expect(page.locator('.assistant-search input')).toBeFocused();await page.getByRole('button',{name:'Core principiante',exact:true}).click();await expect(page.locator('.assistant-results')).toContainText('Plancha');await expect(page.locator('.assistant-plan')).toContainText('30 s en planchas');expect(await snapshot(page)).toEqual(before);await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`docs/assistant-demand/offline-${info.project.name}.jpg`,type:'jpeg',quality:90});
 }finally{await context.setOffline(false);}
});
