import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const prevented=(p:Page)=>p.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true})));
async function blocked(p:Page,key:string|null){await p.evaluate(key=>{(window as unknown as {blockedKey:string|null}).blockedKey=key;},key);}
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{
  const original=Storage.prototype.setItem;(window as unknown as {blockedKey:string|null}).blockedKey=null;
  Storage.prototype.setItem=function(key,value){if(key===(window as unknown as {blockedKey:string|null}).blockedKey)throw new DOMException('synthetic quota','QuotaExceededError');return original.call(this,key,value);};
 });
});
test('aviso solo con favoritos pendientes; navegar dentro conserva borrador y reintentar libera salida',async({page},info)=>{
 await page.goto('/#home');expect(await prevented(page)).toBe(false);await blocked(page,'fitfinder.favorites.v1');await page.goto('/#catalog');await page.getByRole('button',{name:'Guardar en favoritos: Sentadilla',exact:true}).click();expect(await prevented(page)).toBe(true);
 await page.goto('/#backups');const panel=page.getByRole('region',{name:'Guardados pendientes de esta visita',exact:true});await expect(panel).toBeVisible();expect(await prevented(page)).toBe(true);await mkdir('docs/pending-exit',{recursive:true});await panel.screenshot({path:`docs/pending-exit/pending-${info.project.name}.jpg`,type:'jpeg',quality:90});await blocked(page,null);await panel.getByRole('button',{name:'Reintentar favoritos',exact:true}).click();expect(await prevented(page)).toBe(false);
});
test('Live guardado no bloquea salida; cuota activa aviso incluso fuera de Live y reintento lo retira',async({page})=>{
 await page.goto('/#live-workout');const live=page.locator('#live-workout');await live.getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true}).check();await live.getByRole('button',{name:'Preparar sesión',exact:true}).click();expect(await prevented(page)).toBe(false);await live.getByRole('button',{name:'Comenzar entrenamiento',exact:true}).click();expect(await prevented(page)).toBe(false);await blocked(page,'fitfinder.live.v1');await live.getByRole('spinbutton',{name:'Repeticiones',exact:true}).first().fill('8');expect(await prevented(page)).toBe(true);await page.goto('/#home');expect(await prevented(page)).toBe(true);await page.goto('/#live-workout');await blocked(page,null);await live.getByRole('button',{name:'Reintentar guardado de sesión',exact:true}).click();expect(await prevented(page)).toBe(false);await expect(live.getByRole('spinbutton',{name:'Repeticiones',exact:true}).first()).toHaveValue('8');
});
test('confirmación nativa de Chromium permite quedarse y recuperar sin perder el borrador',async({page,browserName})=>{
 test.skip(browserName!=='chromium','El diálogo nativo de WebKit depende del anfitrión; se verifica el evento por separado.');
 await page.goto('/#home');await blocked(page,'fitfinder.favorites.v1');await page.goto('/#catalog');await page.getByRole('button',{name:'Guardar en favoritos: Sentadilla',exact:true}).click();const dialog=page.waitForEvent('dialog');const reload=page.reload({timeout:2000}).catch(()=>null);const warning=await dialog;expect(warning.type()).toBe('beforeunload');await warning.dismiss();await reload;await expect(page.getByRole('button',{name:'Quitar de favoritos: Sentadilla',exact:true})).toBeVisible();await page.goto('/#backups');await blocked(page,null);await page.getByRole('button',{name:'Reintentar favoritos',exact:true}).click();expect(await prevented(page)).toBe(false);await page.reload();expect(await prevented(page)).toBe(false);
});
