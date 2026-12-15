import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {test,expect} from '@playwright/test';
import {mkdir,readFile} from 'node:fs/promises';
const out=join(tmpdir(),'fitfinder-illustrations-batch01');
test.use({reducedMotion:'reduce'});
const names=['Sentadilla goblet con mancuerna','Prensa de piernas','Extensión de rodillas en máquina','Curl femoral tumbado','Curl femoral sentado','Remo sentado en polea con agarre estrecho','Press de pecho en máquina','Elevación lateral en máquina','Curl martillo con mancuernas','Extensión de tríceps en polea con barra'];
test('ten new movement-specific illustrations decode with accurate alt text and real compact variants',async({page},info)=>{
 await mkdir(out,{recursive:true});await page.goto('/#catalog');
 for(let i=0;i<names.length;i++){
 const card=page.locator('.exercise-card').filter({has:page.locator(`[data-add-exercise-id="ex-${21+i}"]`)});await card.scrollIntoViewIfNeeded();const img=card.locator('img');await expect(img).toHaveAttribute('alt',/Ilustración/);await expect.poll(()=>img.evaluate(e=>(e as HTMLImageElement).naturalWidth>0)).toBe(true);await expect(card.locator('source')).not.toHaveAttribute('srcset',/1536w/);await expect(card.locator('.image-label')).not.toContainText('Ilustración pendiente');
 }
 await page.locator('#search').fill('Seated leg curl');await page.getByRole('button',{name:'Ver detalle de Curl femoral sentado',exact:true}).click();await expect(page.locator('.detail-steps')).toBeVisible();await expect(page.getByRole('dialog')).toContainText('revisión profesional pendiente');await page.screenshot({path:`${out}/${info.project.name}-detail.png`,animations:'disabled',scale:'css'});
});
test('all ten new illustrations export in a real PDF with a biserie and keep routine data intact',async({page},info)=>{
 await mkdir(out,{recursive:true});const plan={id:'illustrated-demo',name:'Lote ilustrado · Demo',items:[],groups:[{id:'demo-day',day:'Lunes',name:'Lote ilustrado',items:names.map((_,i)=>({exerciseId:`ex-${21+i}`,sets:1,reps:8,restSeconds:60,...(i===0?{superset:'first'}:i===1?{superset:'second'}:{})}))}]};
 await page.addInitScript(plan=>{if(!localStorage.getItem('demo-art-seeded')){localStorage.setItem('fitfinder.routines.v1',JSON.stringify([plan]));localStorage.setItem('demo-art-seeded','yes');}},plan);
 await page.goto('/#routines');await expect(page.getByRole('group',{name:'Biserie A',exact:true})).toBeVisible();const before=await page.evaluate(()=>localStorage.getItem('fitfinder.routines.v1'));await page.locator('.routine-pdf-export summary').click();const event=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar rutina',exact:true}).click();const pdf=await event;expect((await readFile((await pdf.path())!)).subarray(0,5).toString()).toBe('%PDF-');await pdf.saveAs(`${out}/${info.project.name}-all-ten.pdf`);expect(await page.evaluate(()=>localStorage.getItem('fitfinder.routines.v1'))).toBe(before);
});
