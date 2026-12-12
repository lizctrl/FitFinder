import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { randomUUID } from 'node:crypto';
const kinds=['favorites','routines','training'];
const key=kind=>'fitfinder.'+kind+'.v1';
function environment(){
 const disk=new Map(),blocked=new Set(),cache=new Map();let owner=true;
 function load(url){if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:path=>load(new URL(path+'.ts',url)),structuredClone,TextEncoder,crypto:{randomUUID},window:{localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(blocked.has(k))throw Error('quota');disk.set(k,v);},removeItem:k=>{if(blocked.has(k))throw Error('quota');disk.delete(k);}}}});return exports;}
 load(new URL('../src/services/storage.ts',import.meta.url)).configureWriteAccess(()=>owner,()=> 'Solo consulta');
 return {disk,blocked,owner:value=>owner=value,create:kind=>{const m=load(new URL('../src/state/'+kind+'.ts',import.meta.url));return m[{favorites:'createFavorites',routines:'createRoutines',training:'createTraining'}[kind]](['ex-01','ex-02']);}};
}
const session=id=>({id,date:'2026-01-01',name:id,minutes:15,items:[{exerciseId:'ex-01',sets:1,reps:8,loadKg:12}]});
const mutate=(kind,store,id='local')=>kind==='favorites'?store.toggle(id==='local'?'ex-01':'ex-02'):kind==='routines'?store.create(id):store.logWorkout(session(id));
const data=(kind,store)=>JSON.parse(JSON.stringify(kind==='training'?store.data:store.list));
for(const kind of kinds)test(`reintento ${kind}: cuota conserva memoria; éxito persiste y repetición no escribe`,()=>{
 const e=environment(),store=e.create(kind);assert.equal(store.hasUnsavedChanges,false);e.blocked.add(key(kind));mutate(kind,store);const draft=data(kind,store);assert.equal(store.hasUnsavedChanges,true);assert.equal(store.retrySave(),false);assert.deepEqual(data(kind,store),draft);assert.equal(e.disk.has(key(kind)),false);e.blocked.clear();assert.equal(store.retrySave(),true);assert.equal(store.hasUnsavedChanges,false);assert.equal(store.warning,'');assert.deepEqual(JSON.parse(e.disk.get(key(kind))),draft);const disk=e.disk.get(key(kind));assert.equal(store.retrySave(),false);assert.equal(e.disk.get(key(kind)),disk);const reopened=e.create(kind);assert.deepEqual(data(kind,reopened),draft);assert.equal(reopened.hasUnsavedChanges,false);
});
test('colecciones pendientes se reintentan por separado, sin duplicar historial ni declarar guardado conjunto',()=>{
 const e=environment(),stores=Object.fromEntries(kinds.map(k=>[k,e.create(k)]));for(const k of kinds)e.blocked.add(key(k));for(const k of kinds)mutate(k,stores[k]);const draft=Object.fromEntries(kinds.map(k=>[k,data(k,stores[k])]));e.blocked.delete(key('favorites'));assert.equal(stores.favorites.retrySave(),true);assert.equal(stores.routines.retrySave(),false);assert.equal(stores.training.retrySave(),false);assert.equal(e.disk.has(key('routines')),false);assert.equal(e.disk.has(key('training')),false);for(const k of kinds)assert.deepEqual(data(k,stores[k]),draft[k]);e.blocked.clear();assert.equal(stores.routines.retrySave(),true);assert.equal(stores.training.retrySave(),true);assert.equal(stores.training.data.sessions.length,1);
});
test('propiedad y conflicto se comprueban antes de escribir, conservando el borrador de cada colección',()=>{
 for(const kind of kinds){const e=environment(),a=e.create(kind);e.blocked.add(key(kind));mutate(kind,a);const draft=data(kind,a);e.blocked.clear();const b=e.create(kind);mutate(kind,b,'remote');const newer=e.disk.get(key(kind));e.owner(false);assert.equal(a.retrySave(),false);assert.equal(a.hasUnsavedChanges,true);assert.deepEqual(data(kind,a),draft);e.owner(true);assert.equal(a.retrySave(),false);assert.equal(e.disk.get(key(kind)),newer);assert.deepEqual(data(kind,a),draft);}
});
test('corrupción o borrado externo impiden reanimar una colección desde memoria obsoleta',()=>{
 for(const kind of kinds){const e=environment(),a=e.create(kind);mutate(kind,a);e.blocked.add(key(kind));mutate(kind,a,'second');e.blocked.clear();const draft=data(kind,a);e.disk.set(key(kind),'{corrupt');assert.equal(a.retrySave(),false);assert.equal(e.disk.get(key(kind)),'{corrupt');e.disk.delete(key(kind));assert.equal(a.retrySave(),false);assert.equal(e.disk.has(key(kind)),false);assert.deepEqual(data(kind,a),draft);assert.equal(a.hasUnsavedChanges,true);}
});
test('aceptar restauración confirmada limpia pendiente y conserva formatos sin serializar indicadores',()=>{
 for(const kind of kinds){const e=environment(),a=e.create(kind);e.blocked.add(key(kind));mutate(kind,a);const draft=data(kind,a);e.blocked.clear();e.disk.set(key(kind),JSON.stringify(draft));a.acceptRestored(draft);assert.equal(a.hasUnsavedChanges,false);assert.equal(a.warning,'');assert.equal(a.retrySave(),false);assert.deepEqual(JSON.parse(e.disk.get(key(kind))),draft);assert.equal(e.disk.get(key(kind)).includes('hasUnsavedChanges'),false);}
});
