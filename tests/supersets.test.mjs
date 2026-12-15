import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
import ts from 'typescript';
function setup(initial = {}) {
  const storage = new Map(Object.entries(initial)), cache = new Map(); let now = Date.now(), owner = true;
  function load(url) {
    if(cache.has(url.href))return cache.get(url.href);
    const exports={};cache.set(url.href,exports);
    const code=ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
    vm.runInNewContext(code,{exports,require:p=>load(new URL(p+'.ts',url)),structuredClone,TextEncoder,TextDecoder,crypto:{randomUUID},window:{localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}}});
    if(url.pathname.endsWith('/services/storage.ts'))exports.configureWriteAccess(()=>owner,()=> 'Sin edición');return exports;
  }
  const get=p=>load(new URL('../src/'+p+'.ts',import.meta.url));
  const ids=['ex-01','ex-07','ex-18'];return {storage,get,ids,routines:()=>get('state/routines').createRoutines(ids),live:()=>get('state/live-workout').createLiveWorkout(ids,()=>now),training:()=>get('state/training').createTraining(ids),advance:ms=>now+=ms,block:()=>{owner=false;}};
}
const plain=x=>JSON.parse(JSON.stringify(x));
const items=()=>[{exerciseId:'ex-01',sets:2,reps:8,restSeconds:90,superset:'first'},{exerciseId:'ex-07',sets:2,reps:12,restSeconds:90,superset:'second'}];
test('rutina: enlazar, actualizar rondas, mover bloque, separar y respaldar sin convertir datos antiguos',()=>{
 const env=setup(),store=env.routines();const id=store.create('Noviembre').routineId;
 store.add(id,'ex-01',3,8);store.add(id,'ex-07',3,12);store.add(id,'ex-18',1,0,undefined,30);
 const raw=env.storage.get('fitfinder.routines.v1');assert.ok(!raw.includes('superset'));
 assert.equal(store.linkSuperset(id,'ex-01','ex-07',2,90).ok,true);
 assert.deepEqual(plain(store.list[0].items.map(x=>x.superset)),['first','second',null]);
 assert.equal(store.update(id,'ex-01',4,9,undefined,120).ok,true);assert.equal(store.list[0].items[1].sets,4);assert.equal(store.list[0].items[1].reps,12);assert.equal(store.list[0].items[1].restSeconds,120);
 assert.equal(store.moveExercise(id,'ex-07',1).ok,true);assert.deepEqual(plain(store.list[0].items.map(x=>x.exerciseId)),['ex-18','ex-01','ex-07']);
 const backup=env.get('services/backup');const file=backup.createBackup([],store.list);assert.equal(backup.parseBackup(JSON.stringify(file),env.ids).ok,true);
 assert.equal(env.routines().readable,true);assert.equal(env.routines().list[0].items[1].superset,'first');
 assert.equal(store.unlinkSuperset(id,'ex-07').ok,true);assert.ok(store.list[0].items.every(x=>x.superset===undefined));
});
test('biserie inválida, grupo distinto y escritura sin propiedad no alteran disco',()=>{
 const env=setup(),store=env.routines(),id=store.create('Plan').routineId;store.add(id,'ex-01',2,8);store.add(id,'ex-07',2,8);
 const before=env.storage.get('fitfinder.routines.v1');assert.equal(store.linkSuperset(id,'ex-01','ex-01',2,90).ok,false);assert.equal(store.linkSuperset(id,'ex-01','ex-07',0,90).ok,false);assert.equal(env.storage.get('fitfinder.routines.v1'),before);
 env.block();assert.equal(store.linkSuperset(id,'ex-01','ex-07',2,90).ok,false);assert.equal(env.storage.get('fitfinder.routines.v1'),before);
 const bad=setup({'fitfinder.routines.v1':JSON.stringify([{id:'bad',name:'Original conservado',items:[items()[0]]}])});assert.equal(bad.routines().readable,false);assert.ok(bad.storage.get('fitfinder.routines.v1').includes('superset'));
});
test('Live exige A1-B1-A2-B2, descansa solo tras ambos y registra series reales por ejercicio',()=>{
 const env=setup(),live=env.live();assert.equal(live.prepare({name:'Biserie',items:items()}),true);live.start();
 const d=live.data;assert.equal(live.completeSet('ex-01',d.exercises[0].sets[1].id),false);assert.equal(live.completeSet('ex-07',d.exercises[1].sets[0].id),false);
 assert.equal(live.completeSet('ex-01',d.exercises[0].sets[0].id),true);assert.equal(live.data.rest,null);
 assert.equal(live.completeSet('ex-07',d.exercises[1].sets[0].id),true);assert.equal(live.restRemainingMs(),90000);
 assert.equal(live.updateSet('ex-01',d.exercises[0].sets[0].id,{completed:false}),false);
 assert.equal(live.addSet('ex-01'),false);assert.equal(live.removeSet('ex-01',d.exercises[0].sets[1].id),false);
 assert.equal(live.completeSet('ex-01',d.exercises[0].sets[1].id),true);assert.equal(live.data.rest,null);
 assert.equal(live.completeSet('ex-07',d.exercises[1].sets[1].id),true);
 env.advance(60000);assert.equal(live.finish(env.training()),true);
 const session=env.training().data.sessions[0];assert.deepEqual(plain(session.items.map(x=>x.sets)),[2,2]);assert.equal(session.items.reduce((n,x)=>n+x.sets,0),4);
});
test('Live parcial, recarga y cancelación mantienen pareja sin inventar la serie de B',()=>{
 const env=setup(),live=env.live();live.prepare({name:'Parcial',items:items()});live.start();live.completeSet('ex-01',live.data.exercises[0].sets[0].id);live.pause();
 const restored=env.live();assert.equal(restored.data.exercises[0].superset,'first');const session=env.get('state/live-workout').completedLiveSession(restored.data);assert.equal(session.items.length,1);assert.equal(session.items[0].sets,1);
 assert.equal(restored.cancel(),true);assert.equal(restored.restoreCancelled(),true);assert.equal(restored.data.exercises[1].superset,'second');assert.equal(restored.data.exercises[1].sets.filter(s=>s.completed).length,0);
});
test('eliminar un miembro separa el otro; deshacer restaura ambos y metadata inválida se rechaza',()=>{
 const env=setup(),live=env.live();live.prepare({name:'Edición',items:items()});assert.equal(live.removeExercise('ex-01'),true);assert.equal(live.data.exercises[0].superset,undefined);assert.equal(live.undoRemoval(),true);assert.equal(live.data.exercises[0].superset,'first');
 const malformed=live.data;malformed.exercises[1].sets.pop();assert.equal(env.get('state/live-workout').validLiveWorkout(malformed,new Set(env.ids)),false);
 assert.equal(env.get('types/superset').validSupersets([{...items()[0],superset:'unknown'},items()[1]]),false);
 const a=env.get('services/backup');assert.notEqual(a.routineSignature({id:'a',name:'x',items:items()}),a.routineSignature({id:'a',name:'x',items:items().map(({superset,...rest})=>rest)}));
});
test('biserie mixta mantiene segundos y cronómetro solo en el turno correcto; cero descanso es válido',()=>{
 const env=setup(),live=env.live();const plan=items();plan[1]={exerciseId:'ex-18',sets:2,reps:0,durationSeconds:30,restSeconds:0,superset:'second'};plan[0].restSeconds=0;
 assert.equal(live.prepare({name:'Tiempo',items:plan}),true);live.start();const initial=live.data;
 assert.equal(live.startSetTimer('ex-18',initial.exercises[1].sets[0].id),false);
 live.completeSet('ex-01',initial.exercises[0].sets[0].id);assert.equal(live.startSetTimer('ex-18',initial.exercises[1].sets[0].id),true);env.advance(1000);assert.equal(live.applySetTimer(),true);
 assert.equal(live.completeSet('ex-18',initial.exercises[1].sets[0].id),true);assert.equal(live.restRemainingMs(),0);assert.equal(live.data.exercises[1].sets[0].durationSeconds,1);
 const backup=env.get('services/live-backup');const text=backup.serializeLiveBackup(live.data,new Set(env.ids));const restored=backup.parseLiveBackup(text,new Set(env.ids));assert.equal(restored.exercises[0].superset,'first');assert.equal(restored.exercises[1].superset,'second');
});
