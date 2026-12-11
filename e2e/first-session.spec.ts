import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('primera sesión explica plan, realizado y persistencia sin crear registros al preparar', async ({page}, info) => {
  await page.goto('/#live-workout');
  const live=page.locator('#live-workout');
  await expect(live.getByRole('heading',{name:'Tu primera sesión, en tres pasos'})).toBeVisible();
  await expect(live.locator('.live-first-session')).toContainText(/sin cuenta ni sincronización/i);
  await expect(live.getByRole('link',{name:'Respaldar mis datos ↗'})).toHaveAttribute('href','#backups');
  await expect(live).toContainText('no una prescripción personalizada');
  if(process.env.FITFINDER_FIRST_CAPTURE){await mkdir('docs/first-session',{recursive:true});await live.locator('.live-first-session').scrollIntoViewIfNeeded();await page.screenshot({path:`docs/first-session/start-${info.project.name}.png`});}
  await live.locator('.live-choices input[value="ex-01"]').check();
  await live.getByRole('button',{name:'Preparar sesión',exact:true}).click();
  await expect(live).toContainText('0 kg indica que no registras carga externa');
  const history=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('fitfinder.training.v1')||'{"sessions":[]}').sessions);
  expect(await history()).toHaveLength(0);
  await live.getByRole('button',{name:'Comenzar entrenamiento',exact:true}).click();
  await live.locator('.live-set').first().getByRole('button',{name:'Completar serie',exact:true}).click();
  await live.getByRole('button',{name:'Revisar y finalizar',exact:true}).click();
  expect(await history()).toHaveLength(0);
  await expect(live.locator('.live-summary-stats')).toContainText('1 series');
  await live.getByRole('button',{name:'Confirmar y guardar sesión',exact:true}).click();
  expect(await history()).toHaveLength(1);
  await expect(live.getByRole('heading',{name:'Tu primera sesión, en tres pasos'})).toHaveCount(0);
  await page.reload();
  expect(await history()).toHaveLength(1);
  await expect(live.getByRole('heading',{name:'Tu primera sesión, en tres pasos'})).toHaveCount(0);
});

test('plancha registra segundos explícitos sin repeticiones',async({page})=>{
  await page.goto('/#live-workout');const live=page.locator('#live-workout');
  await live.locator('.live-choices input[value="ex-18"]').check();
  await live.getByRole('button',{name:'Preparar sesión',exact:true}).click();
  await expect(live.getByLabel('Duración realizada (segundos)',{exact:true}).first()).toHaveValue('30');
  await expect(live.getByLabel('Repeticiones',{exact:true})).toHaveCount(0);
  await live.getByRole('button',{name:'Técnica e instrucciones',exact:true}).click();
  const detail=page.locator('#exercise-detail');
  await expect(detail).toContainText('sin revisión profesional acreditada');
  await expect(detail).toContainText('registra la duración de cada serie en segundos');
});
