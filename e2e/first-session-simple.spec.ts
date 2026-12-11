import {test,expect,type Page} from '@playwright/test';
const live=(p:Page)=>p.locator('#live-workout');
const stored=(p:Page)=>p.evaluate(()=>Object.fromEntries(['fitfinder.training.v1','fitfinder.routines.v1','fitfinder.favorites.v1','fitfinder.live.v1'].map(key=>[key,localStorage.getItem(key)])));
test.beforeEach(async({page})=>{await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.route('https://fonts.gstatic.com/**',r=>r.abort());});

test('primera sesión entra desde Mi espacio sin perfil ni rutina y solo guarda al confirmar',async({page})=>{
 await page.goto('/#home');const before=await stored(page);
 await expect(page.locator('.hub-next').getByRole('link',{name:'Preparar mi primera sesión',exact:true})).toBeVisible();
 await expect(page.locator('.hub-shortcuts').getByRole('button',{name:'Registrar sesión',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Preparar mi primera sesión',exact:true}).click();
 const search=live(page).getByRole('searchbox',{name:'Buscar ejercicio o grupo muscular',exact:true});
 await expect(live(page).getByLabel('Entrenamiento guardado para iniciar',{exact:true})).toBeHidden();
 await search.fill('plancha');await search.press('Enter');expect(await stored(page)).toEqual(before);
 await live(page).getByRole('checkbox',{name:'Plancha · Core',exact:true}).check();
 await live(page).getByRole('button',{name:'Preparar sesión',exact:true}).click();
 expect((await stored(page))['fitfinder.training.v1']).toBeNull();
 await expect(live(page).getByRole('button',{name:'Comenzar entrenamiento',exact:true})).toBeVisible();
 await live(page).getByRole('button',{name:'Comenzar entrenamiento',exact:true}).click();
 await live(page).getByRole('button',{name:'Completar serie',exact:true}).first().click();
 await live(page).getByRole('button',{name:'Revisar y finalizar',exact:true}).click();
 await live(page).getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();
 await page.getByRole('link',{name:'Mi espacio',exact:true}).click();
 await expect(page.getByRole('link',{name:'Preparar mi primera sesión',exact:true})).toBeHidden();
 await expect(page.locator('.hub-next').getByRole('button',{name:'Registrar sesión',exact:true})).toBeVisible();
 await page.reload();const history=JSON.parse((await stored(page))['fitfinder.training.v1']!);expect(history.sessions).toHaveLength(1);expect(history.preferences).toBeNull();expect(history.sessions[0].items[0].setDetails[0].durationSeconds).toBe(30);
});

test('filtrar conserva la selección oculta y permite retirarla sin preparar ni escribir datos',async({page})=>{
 await page.goto('/#live-workout');const before=await stored(page);const search=live(page).getByRole('searchbox',{name:'Buscar ejercicio o grupo muscular',exact:true});
 await search.fill('plancha');await live(page).getByRole('checkbox',{name:'Plancha · Core',exact:true}).check();
 await search.fill('sentadilla');await live(page).getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true}).check();
 await expect(live(page).locator('.live-selection')).toContainText('2 ejercicios seleccionados');
 await search.fill('sin coincidencia');await expect(live(page).locator('.live-matches')).toContainText('No hay coincidencias');
 await live(page).getByRole('button',{name:'Quitar Plancha de la selección',exact:true}).click();await expect(search).toBeFocused();
 await expect(live(page).locator('.live-chosen')).not.toContainText('Plancha');
 expect(await stored(page)).toEqual(before);
 await live(page).getByRole('button',{name:'Preparar sesión',exact:true}).click();
 await expect(live(page).getByLabel('Ejercicio actual',{exact:true})).toHaveText('1. Sentadilla');
 expect(JSON.parse((await stored(page))['fitfinder.live.v1']!).exercises.map((e:{exerciseId:string})=>e.exerciseId)).toEqual(['ex-01']);
});

test('planes y registros antiguos no se reescriben; cambiar de plan a selección manual conserva elegidos',async({page})=>{
 const history={version:1,preferences:null,sessions:[{id:'old-start',date:'2026-12-01',name:'Anterior',minutes:20,items:[{exerciseId:'ex-18',sets:2,reps:12,loadKg:0}]}]};
 const routines=[{id:'old-plan',name:'Plan anterior',items:[{exerciseId:'ex-18',sets:2,reps:12}],groups:[]}];
 await page.addInitScript(({history,routines})=>{if(!localStorage.getItem('fitfinder.training.v1')){localStorage.setItem('fitfinder.training.v1',JSON.stringify(history));localStorage.setItem('fitfinder.routines.v1',JSON.stringify(routines));localStorage.setItem('fitfinder.favorites.v1','["ex-18"]');}},{history,routines});
 await page.goto('/#home');await expect(page.getByRole('link',{name:'Preparar mi primera sesión',exact:true})).toBeHidden();const before=await stored(page);
 await page.getByRole('link',{name:'Entrenar en vivo',exact:true}).click();await live(page).getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true}).check();
 const saved=live(page).getByLabel('Entrenamiento guardado para iniciar',{exact:true});await saved.selectOption('old-plan');await expect(live(page).locator('.live-picker')).toBeHidden();await saved.selectOption('');await expect(live(page).getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true})).toBeChecked();
 await saved.selectOption('old-plan');await live(page).getByRole('button',{name:'Preparar sesión',exact:true}).click();
 await expect(live(page).getByLabel('Repeticiones',{exact:true}).first()).toHaveValue('12');const after=await stored(page);for(const key of ['fitfinder.training.v1','fitfinder.routines.v1','fitfinder.favorites.v1'])expect(after[key]).toBe(before[key]);
});

test('selección por teclado a 320 px y alto contraste funciona con descarga offline',async({page,context})=>{
 await page.goto('/#backups');await page.locator('.offline-settings>summary').click();await page.locator('.offline-prepare').click();await expect(page.locator('.offline-state')).toContainText('Disponible sin conexión',{timeout:25000});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);try{
 await page.goto('/#live-workout');await page.setViewportSize({width:320,height:760});await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
 const search=live(page).getByRole('searchbox',{name:'Buscar ejercicio o grupo muscular',exact:true});await search.fill('gluteos');await expect(live(page).getByRole('checkbox',{name:'Puente de glúteos · Glúteos',exact:true})).toBeVisible();
 await search.fill('sentadilla');const choice=live(page).getByRole('checkbox',{name:'Sentadilla · Piernas',exact:true});await choice.press('Space');await expect(choice).toBeFocused();
 await expect(live(page).getByRole('button',{name:'Quitar Sentadilla de la selección',exact:true})).toBeVisible();await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await live(page).getByRole('button',{name:'Preparar sesión',exact:true}).click();await expect(live(page).getByRole('button',{name:'Comenzar entrenamiento',exact:true})).toBeVisible();expect((await stored(page))['fitfinder.training.v1']).toBeNull();
 }finally{await context.setOffline(false);}
});

test('la entrada nueva conserva el aviso de precaución del perfil sin convertirlo en una recomendación',async({page})=>{
 const history={version:1,preferences:{goal:'Constancia',level:'Principiante',days:['Lunes'],minutes:20,equipment:['Peso corporal'],focus:'',precaution:true},sessions:[]};
 await page.addInitScript(value=>{if(!localStorage.getItem('fitfinder.training.v1'))localStorage.setItem('fitfinder.training.v1',JSON.stringify(value));},history);
 await page.goto('/#home');await expect(page.locator('.hub-coach')).toContainText('La generación automática está pausada');const before=await stored(page);
 await page.getByRole('link',{name:'Preparar mi primera sesión',exact:true}).click();await live(page).getByRole('searchbox',{name:'Buscar ejercicio o grupo muscular',exact:true}).fill('plancha');
 expect(await stored(page)).toEqual(before);
});
