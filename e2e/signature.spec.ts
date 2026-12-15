import { test, expect, type Page, type Locator } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const nav = (page: Page) => page.getByRole('navigation', { name: 'Navegación principal' });
test.beforeEach(async ({ page }) => {
 await page.clock.setFixedTime(new Date('2026-12-09T18:00:00Z'));
 await page.route('https://fonts.googleapis.com/**', route => route.abort()); await page.route('https://fonts.gstatic.com/**', route => route.abort());
 await page.addInitScript(() => {
   if (localStorage.getItem('fitfinder.training.v1')) return;
   localStorage.setItem('fitfinder.favorites.v1', JSON.stringify(['ex-01']));
   localStorage.setItem('fitfinder.routines.v1', JSON.stringify([{id:'signature-plan',name:'Diciembre · Mi plan',items:[],groups:[{id:'signature-day',day:'Miércoles',name:'Piernas y core',scheduledDate:'2026-12-09',items:[{exerciseId:'ex-01',sets:3,reps:10},{exerciseId:'ex-18',sets:2,reps:20}]}]}]));
   localStorage.setItem('fitfinder.training.v1', JSON.stringify({version:1,preferences:null,sessions:Array.from({length:10},(_,i)=>({id:`signature-${i}`,date:`2026-12-${String(i+1).padStart(2,'0')}`,name:'Piernas y core',minutes:30,items:[{exerciseId:'ex-01',sets:3,reps:10,loadKg:20+i*2},{exerciseId:'ex-18',sets:2,reps:20,loadKg:0}]})).filter(s=>s.date<='2026-12-09')}));
 });
});

test('galería de pantallas y estados de Signature', async ({ page }, info) => {
 test.setTimeout(120000);
 const round=process.env.FITFINDER_SIGNATURE_CAPTURE;
 const profile=info.project.name==='chromium-desktop'?'desktop':'mobile';
 await page.setViewportSize(profile==='desktop'?{width:1440,height:1000}:{width:390,height:844});
 async function shot(name:string, target?:Locator) {
   if(target) await target.evaluate(el=>el.scrollIntoView({block:'start'}));
   if(!round) return;
   await mkdir(`docs/signature/${round}/${profile}`,{recursive:true});
   await page.screenshot({path:`docs/signature/${round}/${profile}/${name}.jpg`,type:'jpeg',quality:78,scale:'css',animations:'disabled'});
 }
 await page.goto('/'); await expect(page.locator('.hero')).toBeVisible(); await shot('01-welcome');
 await page.getByRole('link',{name:'Buscar un ejercicio',exact:true}).click(); await expect(page.locator('#search')).toBeFocused();
 await shot('02-library',page.locator('#catalog-title'));
 await page.locator('#search').fill('sentadilla'); await expect(page.locator('#result-count')).toHaveText('2 ejercicios disponibles'); await shot('03-search',page.locator('.filter-panel'));
 await page.locator('#search').fill('sin-coincidencia-qa'); await shot('04-empty',page.locator('#empty-state')); await page.locator('#search').fill('');
 await page.locator('.advanced-filters > summary').click(); await page.locator('#equipment').selectOption('Mancuernas'); expect(await page.locator('#equipment').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44); await shot('05-filters',page.locator('.filter-panel')); await page.getByRole('button',{name:'Limpiar filtros',exact:true}).click();
 await page.locator('.muscle-map > summary').click(); await shot('06-catalog-atlas',page.locator('.muscle-map')); await page.locator('.muscle-map > summary').click();
 await page.getByRole('button',{name:'Ver ejercicio destacado: Sentadilla',exact:true}).click(); await expect(page.getByRole('dialog',{name:'Sentadilla',exact:true})).toBeVisible(); await shot('07-exercise-detail'); await page.keyboard.press('Escape');
 await nav(page).getByRole('link',{name:/^Favoritos/}).click(); await shot('08-favorites',page.locator('#catalog-title'));
 await nav(page).getByRole('link',{name:'Mis rutinas',exact:true}).click(); await shot('09-routines',page.locator('#routines-title')); await shot('10-agenda',page.getByRole('region',{name:'Agenda mensual',exact:true})); await shot('11-group-builder',page.getByRole('article',{name:'Diciembre · Mi plan',exact:true}));
 await nav(page).getByRole('link',{name:'Mi espacio',exact:true}).click(); await expect(page.locator('#body-title')).toBeVisible(); await shot('12-my-space',page.locator('#hub-title'));
 await shot('13-body-explore',page.locator('#body-title'));
 await page.locator('.body-modes').getByRole('button',{name:'Actividad muscular',exact:true}).click(); await shot('14-body-activity',page.locator('#body-title'));
 await page.locator('.body-modes').getByRole('button',{name:'Distribución de entrenamiento',exact:true}).click(); await shot('15-body-distribution',page.locator('#body-title'));
 await shot('16-progress',page.locator('#ff-progress-title')); await shot('17-progress-chart',page.locator('.ff-progress-card').filter({has:page.getByRole('heading',{name:'Tu carga, en el tiempo',exact:true})})); await shot('18-progress-calendar',page.locator('.ff-progress-card').filter({has:page.getByRole('heading',{name:'La constancia deja huella',exact:true})}));
 await shot('19-week',page.locator('.hub-week'));
 await page.locator('summary').filter({hasText:'Tu perfil de entrenamiento'}).click(); await shot('20-profile',page.locator('.hub-profile'));
 await page.getByRole('button',{name:'Registrar sesión',exact:true}).click(); await page.locator('.hub-log select[name="workout"]').selectOption({index:1}); expect(await page.locator('.hub-log select').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44); await shot('21-record-context',page.locator('.hub-log'));
 await shot('22-history',page.locator('.hub-progress'));
 await page.locator('.hub-progress tbody tr').first().getByRole('button').click(); await shot('23-correction',page.getByRole('form',{name:'Corregir registro',exact:true})); await page.getByRole('button',{name:'Cancelar corrección',exact:true}).click();
 await page.locator('summary').filter({hasText:'Privacidad y datos de entrenamiento'}).click(); await shot('24-privacy',page.locator('.hub-export'));
 await nav(page).getByRole('link',{name:'Asistente',exact:true}).click(); await shot('25-assistant',page.locator('#assistant-page-title')); await page.locator('.assistant-search input[name="query"]').fill('piernas'); await page.locator('.assistant-search').getByRole('button',{name:/Encontrar ejercicios/}).click(); expect(await page.locator('.assistant-result-copy').first().evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(100); await shot('26-assistant-results',page.locator('.assistant-results'));
 await page.goto('/#backups'); await expect(page.locator('.backup-panel')).toHaveJSProperty('open',true); await shot('27-settings',page.locator('.backup-panel'));
 await expect(page.locator('#app')).toBeVisible();
});

test('composiciones de las vistas principales respetan ocho anchos y navegación', async ({ page }) => {
 test.setTimeout(120000);
 await page.goto('/#catalog');
 for(const width of [320,360,390,430,768,1024,1440,1920]) {
  await page.setViewportSize({width,height:1000});
  for(const name of ['Explorar','Mis rutinas','Mi espacio','Asistente']) {
   await nav(page).getByRole('link',{name,exact:true}).click();
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await expect(nav(page).getByRole('link',{name,exact:true})).toHaveAttribute('aria-current','page');
  }
 }
});
