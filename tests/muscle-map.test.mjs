import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const exports = {};
const code = ts.transpileModule(fs.readFileSync(new URL('../src/data/muscle-map.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
vm.runInNewContext(code, { exports });
const { muscleViews } = exports;
test('mapa frontal y posterior cubren los siete grupos con regiones únicas por vista', () => {
  const all = new Set();
  for (const view of ['front', 'back']) {
    const regions = muscleViews[view];
    assert.equal(new Set(regions.map(region => region.group)).size, regions.length);
    for (const region of regions) {
      all.add(region.group);
      assert.ok(region.path.startsWith('M'));
      assert.equal(region.path.includes('NaN'), false);
    }
  }
  assert.deepEqual([...all].sort(), ['Brazos', 'Core', 'Espalda', 'Glúteos', 'Hombros', 'Pecho', 'Piernas'].sort());
  assert.ok(muscleViews.front.some(region => region.group === 'Pecho'));
  assert.ok(muscleViews.back.some(region => region.group === 'Espalda'));
  assert.ok(muscleViews.back.some(region => region.group === 'Glúteos'));
});

test('modelos originales mantienen grupos, límites y coordenadas finitas sin cambiar el neutro',()=>{
 const {getBodyArtwork,bodyOutline,bodyDetails}=exports;
 const neutral=getBodyArtwork('neutral');assert.equal(neutral.outline,bodyOutline);assert.equal(neutral.details.front,bodyDetails.front);assert.equal(neutral.details.back,bodyDetails.back);
 for(const model of ['neutral','male','female']){
  const art=getBodyArtwork(model);assert.equal(getBodyArtwork(model),art);
  for(const view of ['front','back']){
   assert.deepEqual(Array.from(art.views[view],r=>r.group),Array.from(muscleViews[view],r=>r.group));
   assert.deepEqual(Array.from(art.views[view],r=>r.mirrored),Array.from(muscleViews[view],r=>r.mirrored));
   for(const path of [art.outline,art.details[view],...art.views[view].map(r=>r.path)]){
    assert.doesNotMatch(path,/NaN|Infinity|undefined/);
    const tokens=path.match(/[MLCQZHV]|-?\d+(?:\.\d+)?/g);let command='',index=0;
    for(const token of tokens){if(/^[MLCQZHV]$/.test(token)){command=token;index=0;continue;}const value=Number(token);assert.ok(Number.isFinite(value));const isY=command==='V'||command!=='H'&&index%2===1;assert.ok(value>=0&&value<=(isY?470:240),`${model}: ${token} outside viewBox`);index++;}
   }
   if(model!=='neutral')assert.ok(art.details[view].length>bodyDetails[view].length*2,'new models include original surface detail');
  }
 }
 assert.notEqual(getBodyArtwork('male').outline,getBodyArtwork('female').outline);
});
