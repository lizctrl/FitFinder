import {test,expect,type Page} from '@playwright/test';
const stored=(page:Page)=>page.evaluate(()=>Object.fromEntries(['fitfinder.training.v1','fitfinder.routines.v1','fitfinder.favorites.v1','fitfinder.live.v1'].map(key=>[key,localStorage.getItem(key)])));

test('consultar técnica antes de preparar conserva búsqueda, selección y datos anteriores',async({page})=>{
 const history={version:1,preferences:null,sessions:[{id:'preview-old',date:'2026-12-01',name:'Antes',minutes:10,items:[{exerciseId:'ex-18',sets:2,reps:12,loadKg:0}]}]};
 await page.addInitScript(value=>{if(!localStorage.getItem('fitfinder.training.v1'))localStorage.setItem('fitfinder.training.v1',JSON.stringify(value));},history);
 await page.goto('/#live-workout');const before=await stored(page);const live=page.locator('#live-workout');const search=live.getByRole('searchbox',{name:'Buscar ejercicio o grupo muscular',exact:true});
 await live.getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true}).check();await search.fill('banca');
 const preview=live.getByRole('button',{name:'Ver técnica y material de Press de banca',exact:true});await preview.click();
 const detail=page.locator('#exercise-detail');await expect(detail).toBeVisible();await expect(detail).toContainText('Soportes de seguridad');await expect(detail.locator('figcaption')).toContainText('No muestra un montaje completo');await expect(detail).toContainText('sin revisión profesional acreditada');
 await page.keyboard.press('Escape');await expect(preview).toBeFocused();await expect(search).toHaveValue('banca');await expect(live.locator('.live-selection')).toContainText('1 ejercicio seleccionado');expect(await stored(page)).toEqual(before);
 await live.getByRole('checkbox',{name:'Press de banca · Pecho',exact:true}).check();await search.fill('');await expect(live.getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true})).toBeChecked();await live.getByRole('button',{name:'Preparar sesión',exact:true}).click();
 expect(JSON.parse((await stored(page))['fitfinder.live.v1']!).exercises.map((e:{exerciseId:string})=>e.exerciseId)).toEqual(['ex-01','ex-09']);expect((await stored(page))['fitfinder.training.v1']).toEqual(before['fitfinder.training.v1']);
});

test('previsualización por teclado funciona offline a 320 px sin seleccionar ni guardar',async({page,context,browserName})=>{
 await page.goto('/#backups');await page.locator('.offline-settings>summary').click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);try{
 await page.goto('/#live-workout');await page.setViewportSize({width:320,height:760});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});const before=await stored(page);const live=page.locator('#live-workout');const search=live.getByRole('searchbox',{name:'Buscar ejercicio o grupo muscular',exact:true});await search.fill('dead bug');
 const choice=live.getByRole('checkbox',{name:'Dead bug · Core',exact:true});const preview=live.getByRole('button',{name:'Ver técnica y material de Dead bug',exact:true});if(browserName==='chromium'){await choice.press('Tab');await expect(preview).toBeFocused();}await preview.press('Enter');await expect(page.locator('#exercise-detail')).toContainText('no dos');await page.keyboard.press('Escape');await expect(preview).toBeFocused();await expect(choice).not.toBeChecked();expect(await stored(page)).toEqual(before);
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await search.fill('sin coincidencias');await expect(live.locator('.live-choice:visible')).toHaveCount(0);await expect(live.locator('.live-matches')).toContainText('No hay coincidencias');
 }finally{await context.setOffline(false);}
});
