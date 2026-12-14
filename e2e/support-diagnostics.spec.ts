import { test, expect, type Page } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
const disk = (page: Page) => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
async function open(page: Page) {
 await page.goto('/#backups');
 await page.locator('.backup-help>summary').click();
 await page.getByRole('button',{name:'Preparar informe técnico',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Revisa tu informe técnico',exact:true})).toBeFocused();
}
test('revisa, descarga exactamente lo revisado y cierra sin exponer contenido ni modificar datos',async({page},info)=>{
 await page.addInitScript(()=>{localStorage.setItem('fitfinder.training.v1',JSON.stringify({version:1,preferences:null,sessions:[{id:'PRIVATE-ID',name:'PRIVATE-NAME',notes:'PRIVATE-NOTE',date:'2026-12-09',minutes:10,items:[{exerciseId:'ex-01',sets:2,reps:8,loadKg:17}]}]}));localStorage.setItem('fitfinder.assistant-history.v1','["PRIVATE-SEARCH"]');});
 await open(page);const before=await disk(page);const preview=await page.locator('#support-diagnostics-review pre').innerText();expect(preview).not.toContain('PRIVATE');
 const report=JSON.parse(preview);expect(report.collections.training).toEqual({readable:true,pendingSave:false});expect(report.collections.live).toEqual({readable:null,pendingSave:null});
 const received=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar informe revisado',exact:true}).click();const download=await received;
 expect(download.suggestedFilename()).toBe('fitfinder-informe-tecnico.json');expect(await readFile((await download.path())!,'utf8')).toBe(preview);expect(await disk(page)).toEqual(before);
 await expect(page.locator('.support-status')).toContainText('Descarga del informe iniciada');
 await mkdir('docs/support-diagnostics',{recursive:true});await page.locator('#support-diagnostics-title').scrollIntoViewIfNeeded();await page.screenshot({path:`docs/support-diagnostics/review-${info.project.name}.jpg`,type:'jpeg',quality:85});
 await page.getByRole('button',{name:'Cerrar sin descargar',exact:true}).press('Escape');await expect(page.locator('#support-diagnostics-review')).toBeHidden();await expect(page.locator('.backup-diagnostics')).toBeFocused();expect(await disk(page)).toEqual(before);
});
test('fallo de descarga conserva revisión y permite reintentar sin escribir',async({page})=>{
 await open(page);const before=await disk(page);await page.evaluate(()=>{const original=URL.createObjectURL;URL.createObjectURL=()=>{URL.createObjectURL=original;throw Error('PRIVATE-ERROR');};});
 await page.getByRole('button',{name:'Descargar informe revisado',exact:true}).click();await expect(page.locator('.support-status')).toContainText('No se pudo iniciar');await expect(page.locator('#support-diagnostics-review')).not.toContainText('PRIVATE-ERROR');
 const downloaded=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar informe revisado',exact:true}).click();await downloaded;expect(await disk(page)).toEqual(before);
});
test('fallo de módulo permite reintentar; cancelar y abrir actualiza sin duplicar revisiones',async({page})=>{
 let first=true;await page.route('**/assets/support-diagnostics-*.js',route=>{if(first){first=false;return route.abort();}return route.continue();});
 await page.goto('/#backups');await page.locator('.backup-help>summary').click();const before=await disk(page);await page.locator('.backup-diagnostics').click();await expect(page.locator('.backup-diagnostics-status')).toContainText('vuelve a intentarlo');
 await page.locator('.backup-diagnostics').click();await expect(page.locator('#support-diagnostics-review')).toBeVisible();await page.getByRole('button',{name:'Cerrar sin descargar',exact:true}).click();await page.locator('.backup-diagnostics').click();await expect(page.locator('#support-diagnostics-review')).toHaveCount(1);expect(await disk(page)).toEqual(before);
});
test('original ilegible y consulta offline a 320 px permiten informe sin recuperar ni borrar datos',async({page,context})=>{
 await page.addInitScript(()=>{if(!localStorage.getItem('fitfinder.training.v1'))localStorage.setItem('fitfinder.training.v1','PRIVATE-BROKEN');});
 await page.goto('/#backups');await page.locator('.offline-settings>summary').click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);try{await page.reload();await page.setViewportSize({width:320,height:760});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await page.locator('.backup-help>summary').click();await page.locator('.backup-diagnostics').press('Enter');await expect(page.locator('#support-diagnostics-title')).toBeFocused();const before=await disk(page);const text=await page.locator('#support-diagnostics-review pre').innerText();expect(JSON.parse(text).collections.training.readable).toBe(false);expect(text).not.toContain('PRIVATE');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByRole('button',{name:'Cerrar sin descargar',exact:true}).press('Enter');expect(await disk(page)).toEqual(before);}finally{await context.setOffline(false);}
});
test('una pestaña de consulta prepara informe sin tomar edición ni cambiar el almacenamiento compartido',async({page,context})=>{
 await page.goto('/#home');await expect(page.locator('.write-access-control')).toHaveAttribute('data-write-state','editing');
 const reader=await context.newPage();await reader.goto('/#backups');await expect(reader.locator('.write-access-control')).toHaveAttribute('data-write-state','readonly');const before=await disk(reader);
 await reader.locator('.backup-help>summary').click();await reader.locator('.backup-diagnostics').click();await expect(reader.locator('#support-diagnostics-title')).toBeFocused();
 const report=JSON.parse(await reader.locator('#support-diagnostics-review pre').innerText());expect(report.editing).toBe('readonly');expect(await disk(reader)).toEqual(before);await expect(page.locator('.write-access-control')).toHaveAttribute('data-write-state','editing');await reader.close();
});
