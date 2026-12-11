import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
import ts from 'typescript';
const ids=['ex-01','ex-18','ex-20'];
function environment(initial={}){
 const disk=new Map(Object.entries(initial)),cache=new Map();let now=new Date('2026-12-10T18:00:00Z').getTime(),denied=false,owner=true;
 function load(path){const url=new URL(path,import.meta.url);if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:p=>load(new URL(p+'.ts',url).href),structuredClone,crypto:{randomUUID},window:{localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(denied)throw Error('quota');disk.set(k,v);},removeItem:k=>disk.delete(k)}}});if(url.pathname.endsWith('/services/storage.ts'))exports.configureWriteAccess(()=>owner,()=> 'Solo consulta');return exports;}
 const core=load('../src/state/live-workout.ts');return{core,disk,create:()=>core.createLiveWorkout(ids,()=>now),training:()=>load('../src/state/training.ts').createTraining(ids),advance:ms=>now+=ms,deny:()=>{denied=true;},revoke:()=>{owner=false;}};
}
const plan=()=>({name:'Core',items:[{exerciseId:'ex-18',sets:2,reps:0,durationSeconds:30,restSeconds:60},{exerciseId:'ex-20',sets:1,reps:0,durationSeconds:40},{exerciseId:'ex-01',sets:1,reps:12}]});
const prepare=e=>{const live=e.create();live.prepare(plan());return live;};
const first=live=>live.data.exercises[0].sets[0].id;
const raw=e=>e.disk.get('fitfinder.live.v1');
const plain=v=>JSON.parse(JSON.stringify(v));

test('solo una plancha pendiente y una sesión en curso pueden iniciar un cronómetro',()=>{
 const e=environment(),live=prepare(e),id=first(live);assert.equal(live.startSetTimer('ex-18',id),false);live.start();
 assert.equal(live.startSetTimer('ex-01',live.data.exercises[2].sets[0].id),false);assert.equal(live.startSetTimer('ex-18','missing'),false);
 live.startRest(60);assert.equal(live.startSetTimer('ex-18',id),true);assert.equal(live.data.rest,null);assert.equal(live.startSetTimer('ex-20',live.data.exercises[1].sets[0].id),false);assert.equal(live.data.exercises[0].sets[0].durationSeconds,30);
 e.advance(12500);assert.equal(live.setElapsedMs(),12500);assert.equal(live.data.exercises[0].sets[0].completed,false);assert.equal(live.startRest(60),false);
});
test('pausa y continuación acumulan solo los tramos activos; aplicar trunca a segundos y no completa la serie',()=>{
 const e=environment(),live=prepare(e),id=first(live);live.start();live.startSetTimer('ex-18',id);e.advance(12500);assert.equal(live.pauseSetTimer(),true);e.advance(10000);assert.equal(live.setElapsedMs(),12500);assert.equal(live.resumeSetTimer(),true);e.advance(1750);assert.equal(live.applySetTimer(),true);assert.equal(live.data.setTimer,undefined);assert.equal(live.data.exercises[0].sets[0].durationSeconds,14);assert.equal(live.data.exercises[0].sets[0].completed,false);assert.equal(live.data.rest,null);
 live.completeSet('ex-18',id);assert.equal(live.restRemainingMs(),60000);assert.equal(live.startSetTimer('ex-18',id),false);
});
test('pausa global y recuperación detienen el cronómetro; reanudar sesión no lo arranca automáticamente',()=>{
 const e=environment(),live=prepare(e),id=first(live);live.start();live.startSetTimer('ex-18',id);e.advance(8000);live.pause();e.advance(20000);assert.equal(live.setElapsedMs(),8000);assert.equal(live.resumeSetTimer(),false);live.resume();e.advance(1000);assert.equal(live.setElapsedMs(),8000);live.resumeSetTimer();e.advance(3000);
 const reopened=e.create();assert.equal(reopened.data.status,'interrupted');assert.equal(reopened.data.setTimer.runningSince,null);assert.equal(reopened.setElapsedMs(),11000);e.advance(10000);assert.equal(reopened.setElapsedMs(),11000);assert.equal(live.pauseSetTimer(),false);
});
test('un cronómetro no aplicado bloquea completar, finalizar, quitar o sustituir su serie, sin alterar datos',()=>{
 const e=environment(),live=prepare(e),training=e.training(),id=first(live);live.start();live.startSetTimer('ex-18',id);const before=raw(e);
 assert.equal(live.completeSet('ex-01',live.data.exercises[2].sets[0].id),false);assert.equal(live.finish(training),false);assert.equal(live.removeSet('ex-18',id),false);assert.equal(live.removeExercise('ex-18'),false);assert.equal(live.useDuration('ex-18'),false);assert.equal(live.replaceExercise('ex-18','unknown'),false);assert.equal(live.updateSet('ex-18',id,{completed:true}),false);assert.equal(raw(e),before);assert.equal(e.disk.has('fitfinder.training.v1'),false);
});
test('reiniciar, descartar y cancelar no reemplazan la duración manual ni crean historia',()=>{
 const e=environment(),live=prepare(e),id=first(live);live.start();live.updateSet('ex-18',id,{durationSeconds:47});live.startSetTimer('ex-18',id);e.advance(5000);live.resetSetTimer();assert.equal(live.setElapsedMs(),0);assert.equal(live.data.setTimer.runningSince,null);assert.equal(live.data.exercises[0].sets[0].durationSeconds,47);assert.equal(live.applySetTimer(),false);live.discardSetTimer();assert.equal(live.data.exercises[0].sets[0].durationSeconds,47);live.startSetTimer('ex-18',id);const protectedTimer=JSON.stringify(live.data);assert.equal(live.cancel(),false);assert.equal(JSON.stringify(live.data),protectedTimer);assert.match(live.warning,/cronómetro/);live.discardSetTimer();assert.equal(live.cancel(),true);assert.equal(live.data.setTimer,undefined);assert.equal(live.data.exercises[0].sets[0].durationSeconds,47);assert.equal(e.disk.has('fitfinder.training.v1'),false);
});
test('límites, reloj atrasado y recuperación de segundo plano no generan tiempos negativos ni superiores al formato',()=>{
 const e=environment(),live=prepare(e),id=first(live);live.start();live.startSetTimer('ex-18',id);e.advance(-500);assert.equal(live.setElapsedMs(),0);assert.equal(live.applySetTimer(),false);e.advance(3601000);assert.equal(live.setElapsedMs(),3600000);assert.equal(live.applySetTimer(),true);assert.equal(live.data.exercises[0].sets[0].durationSeconds,3600);
});
test('segundos medidos finalizan y se repiten como duración; el cronómetro no se copia al historial',()=>{
 const e=environment(),live=prepare(e),training=e.training(),id=first(live);live.start();live.startSetTimer('ex-18',id);e.advance(18200);live.applySetTimer();live.completeSet('ex-18',id);assert.equal(live.finish(training),true);assert.equal(training.data.sessions[0].items[0].setDetails[0].durationSeconds,18);assert.equal(training.data.sessions[0].setTimer,undefined);assert.equal(live.repeat(training.data.sessions[0],training),true);assert.equal(live.data.setTimer,undefined);assert.equal(live.data.exercises[0].sets[0].durationSeconds,18);
});
test('sesiones anteriores sin cronómetro se leen igual y metadatos inválidos conservan el original',()=>{
 const e=environment(),live=prepare(e),old=raw(e);const reloaded=e.create();assert.deepEqual(plain(reloaded.data),JSON.parse(old));live.start();live.startSetTimer('ex-18',first(live));const value=live.data;
 for(const patch of [{elapsedMs:-1},{elapsedMs:3600001},{elapsedMs:0.5},{elapsedMs:NaN},{setId:'missing'},{exerciseId:'ex-01'},{runningSince:'now'}]){const bad=structuredClone(value);Object.assign(bad.setTimer,patch);assert.equal(e.core.validLiveWorkout(bad,new Set(ids)),false);}
 const bad={...value,status:'prepared',startedAt:null,runningSince:null};assert.equal(e.core.validLiveWorkout(bad,new Set(ids)),false);
 const text=JSON.stringify({...value,setTimer:null}),invalid=environment({'fitfinder.live.v1':text});assert.equal(invalid.create().readable,false);assert.equal(raw(invalid),text);
});
test('cuota y pérdida de propiedad protegen el disco y conservan el borrador con medición sin publicar',()=>{
 const e=environment(),live=prepare(e);live.start();live.startSetTimer('ex-18',first(live));const before=raw(e);e.advance(9000);e.deny();assert.equal(live.applySetTimer(),true);assert.equal(live.data.exercises[0].sets[0].durationSeconds,9);assert.equal(raw(e),before);assert.match(live.warning,/respaldo/);
 const other=environment(),readonly=prepare(other);readonly.start();readonly.startSetTimer('ex-18',first(readonly));const snapshot=plain(readonly.data);other.revoke();assert.equal(readonly.pauseSetTimer(),false);assert.equal(readonly.discardSetTimer(),false);assert.deepEqual(plain(readonly.data),snapshot);
});
