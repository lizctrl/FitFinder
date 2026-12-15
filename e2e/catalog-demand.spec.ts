import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const out=join(tmpdir(),'fitfinder-catalog-demand');
test.use({reducedMotion:'reduce'});
test('initial catalogue avoids instructional batches; detail loads only its batch and reuses it',async({page},info)=>{
 const batches:string[]=[];page.on('request',r=>{if(/\/assets\/batch-\d+-/.test(r.url()))batches.push(new URL(r.url()).pathname);});
 await page.goto('/#catalog');await expect(page.locator('.exercise-card')).toHaveCount(30);expect(batches).toEqual([]);
 await page.locator('#search').fill('Bodyweight squat');await page.getByRole('button',{name:'Ver detalle de Sentadilla',exact:true}).click();
 await expect(page.locator('.detail-steps')).toContainText('Separa los pies');expect(batches).toHaveLength(1);expect(batches[0]).toContain('batch-01-');
 await page.getByRole('button',{name:'Cerrar detalle del ejercicio',exact:true}).click();await page.locator('#search').fill('RDL');await page.getByRole('button',{name:'Ver detalle de Peso muerto rumano',exact:true}).click();await expect(page.locator('.detail-steps')).toContainText('Sostén las mancuernas');expect(batches).toHaveLength(1);
 await mkdir(out,{recursive:true});await page.screenshot({path:`${out}/${info.project.name}-detail.png`,animations:'disabled',scale:'css'});
});
test('deferred content failure preserves data and can be retried explicitly',async({page})=>{
 await page.route('**/assets/batch-03-*.js',r=>r.abort());await page.goto('/#catalog');
 const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
 await page.locator('#search').fill('Goblet squat');await page.getByRole('button',{name:'Ver detalle de Sentadilla goblet con mancuerna',exact:true}).click();await expect(page.locator('#save-warning')).toContainText('vuelve a pulsar');await expect(page.locator('#exercise-detail')).not.toBeVisible();
 await page.unroute('**/assets/batch-03-*.js');await page.getByRole('button',{name:'Ver detalle de Sentadilla goblet con mancuerna',exact:true}).click();await expect(page.getByRole('dialog',{name:'Sentadilla goblet con mancuerna',exact:true})).toBeVisible();await expect(page.locator('#save-warning')).toBeHidden();expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
});
test('offline preparation includes every deferred batch, even unopened fichas',async({page,context})=>{
 await page.goto('/#backups');await page.locator('.offline-settings summary').first().click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});
 await context.setOffline(true);try{
 await page.goto('/#catalog');await page.reload();
 for(const [query,name,step]of [['Bodyweight squat','Sentadilla','Separa los pies'],['Plank','Plancha','Apoya los antebrazos'],['Goblet squat','Sentadilla goblet con mancuerna','mancuerna']]){
 await page.locator('#search').fill(query);await page.getByRole('button',{name:`Ver detalle de ${name}`,exact:true}).click();await expect(page.getByRole('dialog',{name,exact:true})).toBeVisible();await expect(page.locator('.detail-steps')).toContainText(step);await page.getByRole('button',{name:'Cerrar detalle del ejercicio',exact:true}).click();
 }
 }finally{await context.setOffline(false);}
});

test('cancelled slow detail cannot replace the more recent selection',async({page})=>{
 let release!:()=>void;const hold=new Promise<void>(resolve=>{release=resolve;});let requested=false;
 await page.route('**/assets/batch-01-*.js',async route=>{requested=true;await hold;await route.continue();});
 await page.goto('/#catalog');await page.locator('#search').fill('Bodyweight squat');await page.getByRole('button',{name:'Ver detalle de Sentadilla',exact:true}).click();await expect.poll(()=>requested).toBe(true);
 await expect(page.locator('#favorite-feedback')).toContainText('Cargando ficha');await page.keyboard.press('Escape');await expect(page.locator('#favorite-feedback')).toHaveText('');
 await page.locator('#search').fill('Side plank');await page.getByRole('button',{name:'Ver detalle de Plancha lateral',exact:true}).click();await expect(page.getByRole('dialog',{name:'Plancha lateral',exact:true})).toBeVisible();release();await expect(page.getByRole('dialog',{name:'Plancha lateral',exact:true})).toBeVisible();await expect(page.getByRole('dialog',{name:'Sentadilla',exact:true})).toHaveCount(0);
});
