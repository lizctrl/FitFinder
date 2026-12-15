import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const cache=new Map();function load(url){if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:p=>load(new URL(p+'.ts',url))});return exports;}
const {exercises:full}=load(new URL('../src/data/exercises.ts',import.meta.url));
const {exercises:index}=load(new URL('../src/data/catalog-index.ts',import.meta.url));
const {createExerciseContentLoader}=load(new URL('../src/services/exercise-content.ts',import.meta.url));
test('runtime index and deferred content reconstruct every unchanged source record',async()=>{
 assert.equal(index.length,30);assert.deepEqual(Array.from(index,e=>e.id),Array.from(full,e=>e.id));
 const loaders=Object.fromEntries(index.map((e,i)=>[e.id,async()=>load(new URL(`../src/data/catalog-content/batch-${String(Math.floor(i/10)+1).padStart(2,'0')}.ts`,import.meta.url))]));
 const get=createExerciseContentLoader(index,loaders);
 for(const e of full){const summary=index.find(s=>s.id===e.id);assert.equal('instructions'in summary,false);assert.equal('description'in summary,false);assert.equal(JSON.stringify(await get(e.id)),JSON.stringify({...summary,description:e.description,instructions:e.instructions}));}
});
test('content loader deduplicates, rejects unknown IDs and retries failures without mutating summaries',async()=>{
 const source=JSON.stringify(index);let calls=0;
 const get=createExerciseContentLoader(index,{'ex-01':async()=>{calls++;if(calls===1)throw Error('network');return {default:{'ex-01':{description:'texto',instructions:['paso']}}};}});
 const first=get('ex-01');assert.equal(first,get('ex-01'));await assert.rejects(first,/network/);await assert.rejects(get('unknown'));await assert.rejects(get('__proto__'));
 const recovered=await get('ex-01');assert.equal(recovered.description,'texto');assert.equal(calls,2);assert.equal(JSON.stringify(index),source);
 const invalid=createExerciseContentLoader(index,{'ex-01':async()=>({default:{}})});await assert.rejects(invalid('ex-01'),/incompleta/);
});
