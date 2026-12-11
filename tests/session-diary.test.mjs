import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(url) { const exports={}; vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:p=>load(new URL(p+'.ts',url))}); return exports; }
const {diarySessions,sessionDigest}=load(new URL('../src/assistant/session-diary.ts',import.meta.url));
const catalogue=[{id:'squat',name:'Sentadilla',muscleGroup:'Piernas'},{id:'hip',name:'Puente de glúteos',muscleGroup:'Glúteos'}];
const session=(id,date='2026-12-10')=>({id,date,name:`Sesión ${id}`,minutes:30,items:[{exerciseId:'squat',sets:3,reps:10,loadKg:20}]});
test('diario suma el desglose exacto, calentamientos y agregados sin sustituirlos por la carga máxima',()=>{
 const value=session('exact');value.items[0].setDetails=[{reps:10,loadKg:5,kind:'warmup'},{reps:8,loadKg:20.25,kind:'work'},{reps:10,loadKg:15.5,kind:'work'}];value.items.push({exerciseId:'hip',sets:2,reps:12,loadKg:0});
 assert.deepEqual(JSON.parse(JSON.stringify(sessionDigest(value))),{exercises:2,holdSeconds:0,sets:5,reps:52,volumeKg:367});
 value.items[0].setDetails[1]={reps:6,loadKg:30,kind:'work'};assert.equal(sessionDigest(value).volumeKg,385);
});
test('diario filtra fechas civiles inclusivas, meses y años sin convertir a instantes UTC',()=>{
 const values=[session('old','2025-12-31'),session('first','2026-01-01'),session('last','2026-01-31'),session('next','2026-02-01')];
 assert.deepEqual(Array.from(diarySessions(values,catalogue,'','2026-01-01','2026-01-31'),s=>s.id),['last','first']);assert.equal(diarySessions(values,catalogue,'','2026-01-31','2026-01-31').length,1);assert.equal(diarySessions(values,catalogue,'','2026-02-02','2026-01-01').length,0);
});
test('diario busca nombre, ejercicio y región sin distinguir acentos ni mayúsculas',()=>{
 const value=session('a');value.items[0].exerciseId='hip';assert.equal(diarySessions([value],catalogue,'GLUTEOS').length,1);assert.equal(diarySessions([value],catalogue,'sesion a').length,1);assert.equal(diarySessions([value],catalogue,'sin coincidencia').length,0);assert.equal(diarySessions([],catalogue).length,0);
});
test('diario ordena empates de fecha sin inventar orden horario y no reordena el historial original',()=>{
 const values=[session('z'),session('a'),session('old','2026-12-09')],before=JSON.stringify(values);assert.deepEqual(Array.from(diarySessions(values,catalogue),s=>s.id),['a','z','old']);assert.equal(JSON.stringify(values),before);
});
