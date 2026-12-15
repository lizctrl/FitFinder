import { test, expect } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
const fixture = [{ id:'biserie-plan',name:'Noviembre sintético',items:[],groups:[{id:'monday',day:'Lunes',name:'Glúteos',items:[{exerciseId:'ex-01',sets:3,reps:8},{exerciseId:'ex-07',sets:3,reps:12}]}] }];
async function link(page: import('@playwright/test').Page) {
 await page.goto('/#routines');await page.locator('.superset-editor summary').click();const editor=page.locator('.superset-editor');
 await editor.getByLabel('Rondas de la biserie',{exact:true}).fill('2');await editor.getByLabel('Descanso al terminar ambos (segundos)',{exact:true}).fill('90');
 await editor.getByRole('button',{name:'Guardar biserie',exact:true}).click();await expect(page.getByRole('group',{name:'Biserie A',exact:true})).toBeVisible();
}
test.beforeEach(async({page})=>{await mkdir('docs/technical-release/biseries',{recursive:true});await page.addInitScript(value=>{if(!localStorage.getItem('synthetic-seeded')){localStorage.setItem('fitfinder.routines.v1',JSON.stringify(value));localStorage.setItem('synthetic-seeded','yes');}},fixture);});
test('rutina crea biserie, conserva ambos al recargar y exporta PDF y respaldo con su estructura',async({page,browser},info)=>{
 await link(page);await page.reload();const pair=page.getByRole('group',{name:'Biserie A',exact:true});await expect(pair).toContainText('2 rondas');await expect(pair).toContainText('90 s');
 const form=pair.getByRole('form',{name:'Series y repeticiones de Sentadilla en Noviembre sintético',exact:true});await form.getByLabel('Rondas de Sentadilla',{exact:true}).fill('3');await form.getByRole('button',{name:'Guardar series y repeticiones de Sentadilla',exact:true}).click();await expect(pair).toContainText('3 rondas');await expect(pair.getByLabel('Rondas de Abducción de cadera',{exact:true})).toHaveValue('3');
 await page.locator('.routine-pdf-export summary').click();const event=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar rutina',exact:true}).click();const pdf=await event;const bytes=await readFile((await pdf.path())!);expect(bytes.subarray(0,5).toString()).toBe('%PDF-');await pdf.saveAs(info.outputPath('biserie.pdf'));
 await mkdir('docs/technical-release/biseries',{recursive:true});await pdf.saveAs(`docs/technical-release/biseries/plan-${info.project.name}.pdf`);
 await pair.screenshot({scale:'css',path:`docs/technical-release/biseries/plan-${info.project.name}.png`});
 await page.goto('/#backups');const download=page.waitForEvent('download');await page.locator('#backup-export').click();const backup=JSON.parse(await readFile((await(await download).path())!,'utf8'));expect(backup.routines[0].groups[0].items.map((i:{superset?:string})=>i.superset)).toEqual(['first','second']);
 const context=await browser.newContext();try{const fresh=await context.newPage();await fresh.goto(new URL('/#backups',page.url()).href);await fresh.locator('#backup-file').setInputFiles({name:'synthetic-biserie.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await fresh.locator('#backup-confirm').click();await expect(fresh.locator('#backup-status')).toContainText('rutinas');await fresh.goto(new URL('/#routines',page.url()).href);await expect(fresh.getByRole('group',{name:'Biserie A',exact:true})).toContainText('3 rondas');}finally{await context.close();}
});
test('Live alterna A1 y A2, pausa/recarga, descansa tras ambos y guarda cuatro series reales',async({page},info)=>{
 await link(page);await page.getByRole('button',{name:'Entrenar este grupo',exact:true}).click();await page.getByRole('button',{name:'Comenzar entrenamiento',exact:true}).click();
 await page.locator('.live-biserie').evaluate(el=>el.scrollIntoView({block:'start'}));await page.screenshot({scale:'css',path:`docs/technical-release/biseries/live-start-${info.project.name}.png`});
 for(let i=0;i<4;i++){
  const name=i%2===0?'Sentadilla':'Abducción de cadera';await expect(page.locator('.live-exercise h2')).toHaveText(name);
  const row=page.locator('.live-set:not(.is-complete)').first();await row.getByLabel('Carga (kg)',{exact:true}).fill(i%2===0?'10':'5');await row.getByRole('button',{name:'Completar serie',exact:true}).click();
  const rest=await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.live.v1')!).rest);
  if(i%2===0)expect(rest).toBeNull();else expect(rest.remainingMs).toBe(90000);
  if(i===0){await page.getByRole('button',{name:'Pausar entrenamiento',exact:true}).click();await page.reload();await expect(page.locator('.live-biserie')).toBeVisible();await expect(page.locator('.live-exercise h2')).toHaveText('Abducción de cadera');await page.getByRole('button',{name:'Reanudar entrenamiento',exact:true}).click();}
 }
 await expect(page.locator('.live-biserie')).toContainText('Biserie A');await expect(page.locator('.live-exercise')).toContainText('2 de 2 rondas completadas');
 await page.screenshot({path:`docs/technical-release/biseries/live-${info.project.name}.png`});
 await page.getByRole('button',{name:'Revisar y finalizar',exact:true}).click();await expect(page.locator('.live-review-count')).toHaveText('Series que se guardarán: 4 de 4.');await page.getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();await expect(page.locator('.live-success')).toBeVisible();
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.training.v1')!));expect(data.sessions).toHaveLength(1);expect(data.sessions[0].items.map((i:{sets:number})=>i.sets)).toEqual([2,2]);
 await page.goto('/#home');await expect(page.locator('.ff-progress [data-metric="sets"] strong')).toHaveText('4');await expect(page.locator('.ff-progress [data-metric="volumeKg"] strong')).toHaveText('280');
});
test('crear y separar biserie funciona offline con teclado y reflujo a 320 px',async({page,context})=>{
 await page.goto('/#backups');await page.locator('.offline-settings summary').first().click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});
 await context.setOffline(true);try{
  await page.setViewportSize({width:320,height:800});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await link(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const split=page.getByRole('button',{name:'Separar biserie',exact:true});await split.focus();await expect(split).toBeFocused();await split.press('Enter');await expect(page.getByRole('group',{name:'Biserie A',exact:true})).toHaveCount(0);
  const items=await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.routines.v1')!)[0].groups[0].items);expect(items).toHaveLength(2);expect(items.every((i:{superset?:string})=>!i.superset)).toBe(true);
 }finally{await context.setOffline(false);}
});

test('una biserie incompleta guarda solo la serie realizada del primer ejercicio',async({page})=>{
 await link(page);await page.getByRole('button',{name:'Entrenar este grupo',exact:true}).click();await page.getByRole('button',{name:'Comenzar entrenamiento',exact:true}).click();await page.locator('.live-set').first().getByRole('button',{name:'Completar serie',exact:true}).click();await page.getByRole('button',{name:'Revisar y finalizar',exact:true}).click();await expect(page.locator('.live-review-count')).toHaveText('Series que se guardarán: 1 de 4.');await page.getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();await expect(page.locator('.live-success')).toBeVisible();const session=await page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.training.v1')!).sessions[0]);expect(session.items).toHaveLength(1);expect(session.items[0].exerciseId).toBe('ex-01');expect(session.items[0].sets).toBe(1);
});

test('PDF mantiene juntos los dos miembros cuando la biserie cae al borde de página',async({page},info)=>{
 await page.goto('/#catalog');await page.evaluate(()=>localStorage.setItem('fitfinder.routines.v1',JSON.stringify([{id:'boundary',name:'Límite de página',items:[],groups:[{id:'boundary-day',day:'Lunes',name:'Ocho ejercicios sintéticos',items:Array.from({length:8},(_,i)=>({exerciseId:`ex-${String(i+1).padStart(2,'0')}`,sets:2,reps:8,restSeconds:60,...(i===6?{superset:'first'}:i===7?{superset:'second'}:{})}))}]}])));await page.reload();await page.goto('/#routines');await page.locator('.routine-pdf-export summary').click();const event=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar rutina',exact:true}).click();const pdf=await event;const bytes=await readFile((await pdf.path())!);expect([...bytes.toString('latin1').matchAll(/\/Type \/Page\b/g)]).toHaveLength(2);await pdf.saveAs(`docs/technical-release/biseries/boundary-${info.project.name}.pdf`);
});
