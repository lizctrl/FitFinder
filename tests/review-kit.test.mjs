import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, mkdir, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { build, check, catalogue, html, csv, stale } from '../scripts/build-review-kit.mjs';

test('review kit escapes catalogue text and spreadsheet formulas',()=>{
  assert.equal(html('<script>"&'), '&lt;script&gt;&quot;&amp;');
  assert.equal(csv('=1+1'), '"\'=1+1"');
  assert.equal(csv('a,"b"'), '"a,""b"""');
  assert.throws(()=>catalogue('export const exercises = [];'),/vacío/);
  assert.throws(()=>catalogue('export const exercises = [{"id":"a"},{"id":"a"}];'),/duplicados/);
});
test('review kit covers real catalogue, blank human gates and detects edited artifacts or sources',async()=>{
  const out=await mkdtemp(join(tmpdir(),'fitfinder-review-kit-'));
  try {
    const data=await build(undefined,out);
    const manifest=await check(undefined,out);
    await build(undefined,out);
    assert.deepEqual(await check(undefined,out),manifest, 'generation is reproducible');
    assert.equal(manifest.status,'pending-human-review');
    assert.equal(data.exercises.length,30);
    const page=await readFile(join(out,'index.html'),'utf8');
    for(const e of data.exercises) assert.ok(page.includes(`id="${e.id}"`));
    assert.equal((page.match(/<article /g)??[]).length,30);
    assert.equal((page.match(/src="data:image\/webp;base64,/g)??[]).length,22, '20 existing female illustrations plus two male pilots');
    assert.ok(!page.includes('<script'));
    assert.ok(page.includes('https://www.strengthlog.com/leg-press/'));assert.ok(!page.includes('src="https://'), 'No external media in portable review kit');
    assert.ok(page.includes('Segundos por serie'));
    assert.ok(page.includes('Por cada lado suma el doble'));
    const review=await readFile(join(out,'revision.csv'),'utf8');
    assert.equal(review.trim().split('\r\n').length,211);
    assert.equal((review.match(/"pendiente"/g)??[]).length,210);
    assert.equal((await readFile(join(out,'observacion.csv'),'utf8')).trim().split('\r\n').length,1);
    assert.equal(stale(manifest,{...data,fingerprint:'changed'}),true);
    assert.equal(stale(manifest,{...data,sources:{}}),true);
    await writeFile(join(out,'revision.csv'),'aprobado');
    await assert.rejects(()=>check(undefined,out),/Plantilla alterada/);
    await build(undefined,out);
    await writeFile(join(out,'manifest.json'),JSON.stringify({...manifest,artifacts:{}}));
    await assert.rejects(()=>check(undefined,out),/Manifiesto incompleto/);
    await build(undefined,out);
    const fixture=join(out,'sources');
    for(const file of Object.keys(data.sources)) {
      await mkdir(dirname(join(fixture,file)),{recursive:true});
      await copyFile(new URL('../'+file,import.meta.url),join(fixture,file));
    }
    await check(fixture,out);
    const path=join(fixture,'src/data/exercises.ts');
    await writeFile(path,(await readFile(path,'utf8')).replace('Sentadilla','Sentadilla QA'));
    await assert.rejects(()=>check(fixture,out),/Fuentes cambiadas/);
  } finally { await rm(out,{recursive:true,force:true}); }
});
