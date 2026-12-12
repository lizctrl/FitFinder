import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports={};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../src/services/recovery-originals.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports});
const {RECOVERY_KEYS,recoveryOriginalsText}=exports;
test('originales incluyen Live y journal ilegibles exactamente, sin parsear ni normalizar',()=>{
 const disk=new Map([['fitfinder.favorites.v1','["ex-01"]'],['fitfinder.routines.v1','{roto'],['fitfinder.training.v1','  {"nota":"privada"} \n'],['fitfinder.restore.v1','{pendiente'],['fitfinder.live.v1','{incompleto 漢 \ud800']]);
 const original=JSON.stringify([...disk]);const date=new Date('2026-12-11T18:00:00Z');const text=recoveryOriginalsText(key=>disk.get(key)??null,date);const file=JSON.parse(text);
 assert.equal(file.app,'fitfinder-recovery');assert.equal(file.version,1);assert.equal(file.exportedAt,date.toISOString());assert.equal(Object.keys(file.keys).length,5);for(const key of RECOVERY_KEYS)assert.equal(file.keys[key],disk.get(key));assert.equal(JSON.stringify([...disk]),original);assert.equal(file.keys['fitfinder.live.v1'],'{incompleto 漢 \ud800');
});
test('ausencia es null explícito y solo se consultan las cinco claves documentadas',()=>{
 const calls=[];const file=JSON.parse(recoveryOriginalsText(key=>{calls.push(key);return null;}));assert.equal(calls.length,10);assert.deepEqual([...new Set(calls)],[...RECOVERY_KEYS]);assert.deepEqual(Object.values(file.keys),Array(5).fill(null));assert.equal('fitfinder.assistant.history.v1' in file.keys,false);
});
test('lectura bloqueada o cambios durante captura rechazan todo, sin archivo parcial',()=>{
 let output;assert.throws(()=>{output=recoveryOriginalsText(key=>{if(key==='fitfinder.live.v1')throw Error('denied');return 'original';});},/denied/);assert.equal(output,undefined);
 let calls=0;assert.throws(()=>recoveryOriginalsText(()=>++calls<=5?'before':'after'),/originales cambiaron/);
});
