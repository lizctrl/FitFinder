import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = ts.transpile(readFileSync(new URL('../src/services/pending-exit.ts',import.meta.url),'utf8'),{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022});
const {protectPendingExit}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('salida consulta el estado vigente, advierte solo ante pendientes y permite retirar el control',()=>{
 const target=new EventTarget();let pending=false,calls=0;const dispose=protectPendingExit(target,()=>{calls++;return pending;});
 const attempt=()=>{const e=new Event('beforeunload',{cancelable:true});target.dispatchEvent(e);return e.defaultPrevented;};
 assert.equal(attempt(),false);pending=true;assert.equal(attempt(),true);assert.equal(attempt(),true);pending=false;assert.equal(attempt(),false);assert.equal(calls,4);dispose();pending=true;assert.equal(attempt(),false);assert.equal(calls,4);
});
