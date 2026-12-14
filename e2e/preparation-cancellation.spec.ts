import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const disk=(page:Page)=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
const prepare=(page:Page)=>page.getByRole('button',{name:'Preparar entrenamiento',exact:true});
const cancel=(page:Page)=>page.getByRole('button',{name:'Cancelar preparación',exact:true});
async function open(page:Page){await page.goto('/#home');await page.locator('details.hub-card').filter({has:page.locator('.hub-generate')}).locator('summary').click();await page.locator('.hub-generate input[name="query"]').fill('core');}
test('cancelar mientras carga el módulo permite preparar otra búsqueda y no envía la anterior',async({page})=>{
 let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);let loading!:()=>void;const arrived=new Promise<void>(resolve=>loading=resolve);let requests=0;
 await page.route('**/api/workout',route=>{requests++;return route.abort();});await page.route('**/assets/hybrid-*.js',async route=>{loading();await gate;await route.continue();});
 try{await open(page);await page.locator('.hub-generate input[name="remote"]').check();const before=await disk(page);await prepare(page).click();await arrived;await cancel(page).click();await expect(prepare(page)).toBeFocused();await expect(page.locator('.hub-generation-status')).toContainText('Preparación cancelada');await expect(page.locator('.hub-generation-status')).toBeInViewport({ratio:1});expect(await disk(page)).toEqual(before);
 await page.locator('.hub-generate input[name="remote"]').uncheck();await page.locator('.hub-generate input[name="query"]').fill('piernas');await prepare(page).click();release();await expect(page.locator('.hub-proposal')).toBeVisible();await expect(page.locator('.hub-proposal-items')).toContainText('Sentadilla');expect(requests).toBe(0);expect(await disk(page)).toEqual(before);await expect(cancel(page)).toBeHidden();
 }finally{release();}
});
for(const order of ['old-first','old-last'])test(`respuesta ignorando cancelación ${order} no modifica el trabajo nuevo`,async({page})=>{
 await page.route('**/assets/hybrid-*.js',route=>route.fulfill({contentType:'text/javascript',body:'export function generateWorkout(){return new Promise(resolve=>{(window.qaPreparations??=[]).push(resolve);});}'}));
 await open(page);const before=await disk(page);await prepare(page).click();await expect.poll(()=>page.evaluate(()=>(window as unknown as {qaPreparations?:unknown[]}).qaPreparations?.length??0)).toBe(1);await cancel(page).click();await prepare(page).click();await expect.poll(()=>page.evaluate(()=>(window as unknown as {qaPreparations:unknown[]}).qaPreparations.length)).toBe(2);
 const finish=async(index:number,name:string)=>page.evaluate(({index,name})=>{(window as unknown as {qaPreparations:((value:unknown)=>void)[]}).qaPreparations[index]({proposal:{name,source:'local',items:[{exerciseId:'ex-18',sets:3,reps:0,durationSeconds:30,restSeconds:60}]},message:name});},{index,name});
 if(order==='old-first'){await finish(0,'ANTIGUA');await expect(prepare(page)).toBeDisabled();await expect(cancel(page)).toBeVisible();await expect(page.locator('.hub-proposal')).toBeHidden();}
 await finish(1,'NUEVA');await expect(page.locator('.hub-proposal input[name="name"]')).toHaveValue('NUEVA');if(order==='old-last')await finish(0,'ANTIGUA');await expect(page.locator('.hub-generation-status')).toHaveText('NUEVA');await expect(page.locator('.hub-proposal input[name="name"]')).toHaveValue('NUEVA');expect(await disk(page)).toEqual(before);
});
test('cancelar petición remota conserva datos, devuelve foco y permite propuesta local',async({page},info)=>{
 let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);let started!:()=>void;const begun=new Promise<void>(resolve=>started=resolve);
 await page.route('**/api/workout',async route=>{started();await gate;await route.fulfill({status:502,contentType:'application/json',body:'{}'}).catch(()=>{});});
 try{await open(page);await page.locator('.hub-generate input[name="remote"]').check();const before=await disk(page);await prepare(page).click();await begun;await cancel(page).click();await expect(prepare(page)).toBeFocused();await expect(page.locator('.hub-generation-status')).toContainText('Preparación cancelada');await expect(page.locator('.hub-generation-status')).toBeInViewport({ratio:1});await expect(cancel(page)).toBeHidden();await expect(page.locator('.hub-proposal')).toBeHidden();expect(await disk(page)).toEqual(before);
 await mkdir('docs/preparation-cancellation',{recursive:true});await page.screenshot({path:`docs/preparation-cancellation/cancelled-${info.project.name}.jpg`,type:'jpeg',quality:85});
 await page.locator('.hub-generate input[name="remote"]').uncheck();await prepare(page).click();await expect(page.locator('.hub-proposal')).toBeVisible();release();await expect(page.locator('.hub-generation-status')).toContainText('Propuesta local del catálogo');expect(await disk(page)).toEqual(before);
 }finally{release();}
});
test('cancelación por teclado mantiene reflujo y alto contraste a 320 px',async({page})=>{
 let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);await page.route('**/assets/hybrid-*.js',async route=>{await gate;await route.continue();});
 try{await open(page);await page.setViewportSize({width:320,height:760});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});const before=await disk(page);await prepare(page).press('Enter');await cancel(page).press('Enter');await expect(prepare(page)).toBeFocused();await expect(page.locator('.hub-generation-status')).toContainText('Preparación cancelada');await expect(page.locator('.hub-generation-status')).toBeInViewport({ratio:1});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(await disk(page)).toEqual(before);}finally{release();}
});
