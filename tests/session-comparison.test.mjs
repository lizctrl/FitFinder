import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(url) { const exports={}; vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:p=>load(new URL(p+'.ts',url))});return exports; }
const {compareSessions}=load(new URL('../src/assistant/session-comparison.ts',import.meta.url));
const a=()=>({id:'a',name:'A',date:'2026-12-09',minutes:30,items:[{exerciseId:'squat',sets:3,reps:10,loadKg:20.25,setDetails:[{reps:10,loadKg:5,kind:'warmup'},{reps:8,loadKg:20.25,kind:'work'},{reps:10,loadKg:15.5,kind:'work'}]}]});
const b=()=>({id:'b',name:'B',date:'2026-12-09',minutes:40,items:[{exerciseId:'squat',sets:2,reps:12,loadKg:25,setDetails:[{reps:12,loadKg:20,kind:'work'},{reps:10,loadKg:25,kind:'work'}]},{exerciseId:'core',sets:1,reps:30,loadKg:0}]});
test('comparación usa las series reales y B menos A para totales y ejercicios compartidos',()=>{
 const result=compareSessions(a(),b());assert.equal(result.totalsA.volumeKg,367);assert.equal(result.totalsB.volumeKg,490);assert.deepEqual(JSON.parse(JSON.stringify(result.difference)),{exercises:1,holdSeconds:0,sets:0,reps:24,volumeKg:123,minutes:10});assert.equal(result.exercises[0].difference.maxLoadKg,4.75);assert.equal(result.exercises[0].difference.sets,-1);
});
test('ausencia de ejercicio es null y no un cero ficticio, incluso con volumen cero real',()=>{
 const result=compareSessions(a(),b()),row=result.exercises[1];assert.equal(row.a,null);assert.equal(row.b.volumeKg,0);assert.equal(row.difference,null);assert.equal(row.legacy,true);
});
test('permite misma fecha sin orden horario, rechaza misma identidad y no muta entradas',()=>{
 const first=a(),second=b(),before=JSON.stringify([first,second]);assert.equal(compareSessions(first,first),null);assert.equal(compareSessions(first,second).difference.minutes,10);assert.equal(compareSessions(second,first).difference.minutes,-10);assert.equal(JSON.stringify([first,second]),before);
});
test('corregir y deshacer datos actualiza resultados sin conservar una copia antigua de la comparación',()=>{
 const first=a(),second=b();first.items[0].setDetails[1]={reps:6,loadKg:30,kind:'work'};assert.equal(compareSessions(first,second).difference.volumeKg,105);first.minutes=35;assert.equal(compareSessions(first,second).difference.minutes,5);assert.equal(compareSessions(a(),second).difference.volumeKg,123);
});
test('carga máxima registrada incluye calentamientos y agregados sin atribuir un récord efectivo',()=>{
 const first=a(),second=b();first.items[0].setDetails[0].loadKg=50;assert.equal(compareSessions(first,second).exercises[0].a.maxLoadKg,50);delete second.items[0].setDetails;const row=compareSessions(first,second).exercises[0];assert.equal(row.legacy,true);assert.equal(row.b.volumeKg,600);second.items[0].loadKg=0;first.items[0].setDetails.forEach(set=>set.loadKg=0);assert.equal(compareSessions(first,second).difference.volumeKg,0);
});
