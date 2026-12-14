import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports = {};
vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/services/support-diagnostics.ts', import.meta.url), 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, { exports });
const report = value => JSON.parse(JSON.stringify(exports.supportDiagnostics(value)));
const input = {asset:'index-QA_123.js',editing:'readonly',secure:true,locks:true,worker:false,collections:[{readable:true,pending:false},{readable:false,pending:true},{readable:true,pending:true}]};
test('informe técnico proyecta solo campos permitidos, sin contenido ni identificadores privados', () => {
 const secret='PRIVATE-MARKER';
 const value={...input,url:secret,token:secret,preferences:{name:secret},sessions:[secret],error:secret,collections:input.collections.map(c=>({...c,data:secret,warning:secret}))};
 const result=report(value);assert.equal(JSON.stringify(result).includes(secret),false);
 assert.deepEqual(Object.keys(result),['format','version','startupAsset','editing','capabilities','collections']);
 assert.deepEqual(result.collections,{favorites:{readable:true,pendingSave:false},routines:{readable:false,pendingSave:true},training:{readable:true,pendingSave:true},live:{readable:null,pendingSave:null}});
 assert.equal(result.editing,'readonly');assert.equal(result.startupAsset,'index-QA_123.js');
});
test('informe no convierte desconocido en guardado ni acepta URLs, rutas o mensajes como versión', () => {
 for(const asset of ['https://private.test/index-QA.js?token=secret','/assets/index-QA.js','index-QA.js#secret','index-'+ 'a'.repeat(121)+'.js',undefined]){
  const result=report({...input,asset,editing:'mensaje privado',secure:'yes',locks:0,worker:null,collections:[]});
  assert.equal(result.startupAsset,null);assert.equal(result.editing,'unknown');
  assert.deepEqual(result.capabilities,{secureContext:null,webLocks:null,serviceWorker:null});
  for(const value of Object.values(result.collections)) assert.deepEqual(value,{readable:null,pendingSave:null});
 }
});
test('proyección no muta entradas y captura nuevamente estados actuales sin crear fechas o estadísticas', () => {
 const original=structuredClone(input);const first=report(input);input.collections[0].pending=true;
 const second=report(input);assert.equal(first.collections.favorites.pendingSave,false);assert.equal(second.collections.favorites.pendingSave,true);
 input.collections[0].pending=false;assert.deepEqual(input,original);assert.equal('date' in second,false);assert.equal('sessions' in second,false);
});
