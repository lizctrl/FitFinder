import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/data/exercises.ts',import.meta.url),'utf8');
const catalogue=JSON.parse(source.slice(source.indexOf('= [')+2).trim().replace(/;$/,'')) as {id:string;name:string;instructions:string[];illustration?:{note?:string}}[];
const oldTraining={version:1,preferences:null,sessions:[{id:'content-old',date:'2026-12-01',name:'Antes de la revisión',minutes:15,items:[{exerciseId:'ex-19',sets:1,reps:6,loadKg:0,setDetails:[{reps:6,loadKg:0,kind:'work',repSide:'left',note:'Lado sin referencia anatómica'}]},{exerciseId:'ex-20',sets:2,reps:12,loadKg:0}]}]};
const oldRoutines=[{id:'content-plan',name:'Plan anterior',items:[{exerciseId:'ex-20',sets:2,reps:12}],groups:[]}];
const snapshot=(p:Page)=>p.evaluate(()=>Object.fromEntries(['fitfinder.training.v1','fitfinder.routines.v1','fitfinder.favorites.v1'].map(k=>[k,localStorage.getItem(k)])));
test.beforeEach(async({page})=>{await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.route('https://fonts.gstatic.com/**',r=>r.abort());await page.addInitScript(({training,routines})=>{if(!localStorage.getItem('fitfinder.training.v1')){localStorage.setItem('fitfinder.training.v1',JSON.stringify(training));localStorage.setItem('fitfinder.routines.v1',JSON.stringify(routines));localStorage.setItem('fitfinder.favorites.v1','["ex-09"]');}},{training:oldTraining,routines:oldRoutines});});

test('las treinta fichas muestran sus instrucciones completas y notas sin reescribir datos anteriores',async({page})=>{
 await page.goto('/#catalog');const before=await snapshot(page);
 for(const exercise of catalogue){
  const opener=page.getByRole('button',{name:`Ver detalle de ${exercise.name}`,exact:true});await opener.click();const detail=page.locator('#exercise-detail');await expect(detail).toBeVisible();await expect(detail.locator('.detail-steps li')).toHaveText(exercise.instructions);
  await expect(detail).toContainText('sin revisión profesional acreditada');if(exercise.illustration?.note)await expect(detail.locator('figcaption')).toContainText(exercise.illustration.note);
  await page.keyboard.press('Escape');await expect(opener).toBeFocused();
 }
 expect(await snapshot(page)).toEqual(before);
 await page.getByRole('link',{name:'Mi espacio',exact:true}).click();await page.getByRole('link',{name:'Entrenar en vivo',exact:true}).click();const live=page.locator('#live-workout');await live.getByLabel('Entrenamiento guardado para iniciar',{exact:true}).selectOption('content-plan');await live.getByRole('button',{name:'Preparar sesión',exact:true}).click();await expect(live.getByLabel('Repeticiones',{exact:true}).first()).toHaveValue('12');expect(await snapshot(page)).toEqual(before);
});

test('notas de ilustración y conteo siguen legibles offline a 320 px con alto contraste',async({page,context})=>{
 await page.goto('/#backups');await page.locator('.offline-settings>summary').click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await context.setOffline(true);
 try{
  await page.goto('/#catalog');await page.setViewportSize({width:320,height:760});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  for(const name of ['Press de banca','Aperturas con mancuernas','Dead bug']){
   await page.getByRole('button',{name:`Ver detalle de ${name}`,exact:true}).click();const detail=page.locator('#exercise-detail');await expect.poll(()=>detail.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);await expect(detail.locator('.detail-steps li')).toHaveCount(catalogue.find(e=>e.name===name)!.instructions.length);await page.keyboard.press('Escape');
  }
  expect(JSON.parse((await snapshot(page))['fitfinder.training.v1']!).sessions).toEqual(oldTraining.sessions);
 }finally{await context.setOffline(false);}
});

test('las propuestas locales cargadas bajo demanda siguen disponibles sin red y no escriben al previsualizar',async({page,context})=>{
 const requests:string[]=[];page.on('request',request=>requests.push(request.url()));
 await page.goto('/#home');await expect(page.locator('.hub-coach')).toBeVisible();expect(requests.some(url=>/\/assets\/hybrid-/.test(url))).toBe(false);
 await page.goto('/#backups');await page.locator('.offline-settings>summary').click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);try{
  await page.goto('/#home');const before=await snapshot(page);await page.locator('.hub-generate').locator('..').locator('summary').click();await page.locator('.hub-generate input[name="query"]').fill('core');await page.locator('.hub-generate button[type="submit"]').click();await expect(page.locator('.hub-generation-status')).toHaveText('Propuesta local del catálogo.');await expect(page.locator('.hub-proposal')).toBeVisible();expect(await snapshot(page)).toEqual(before);expect(requests.some(url=>url.includes('/api/workout'))).toBe(false);
 }finally{await context.setOffline(false);}
});
