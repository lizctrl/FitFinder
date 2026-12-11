import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
import ts from 'typescript';
const ids=['ex-18','ex-20','ex-01'];
function environment(initial={}){
 const disk=new Map(Object.entries(initial)),cache=new Map();let now=new Date('2026-12-10T18:00:00Z').getTime(),denied=false,owner=true;
 function load(path){const url=new URL(path,import.meta.url);if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:p=>load(new URL(p+'.ts',url).href),structuredClone,crypto:{randomUUID},window:{localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(denied)throw Error('quota');disk.set(k,v);},removeItem:k=>disk.delete(k)}}});if(url.pathname.endsWith('/services/storage.ts'))exports.configureWriteAccess(()=>owner,()=> 'Solo consulta');return exports;}
 const core=load('../src/state/live-workout.ts');return{core,disk,create:()=>core.createLiveWorkout(ids,()=>now),training:()=>load('../src/state/training.ts').createTraining(ids),advance:ms=>now+=ms,deny:()=>{denied=true;},revoke:()=>{owner=false;}};
}
const prepare=e=>{const live=e.create();live.prepare({name:'Core',items:[{exerciseId:'ex-18',sets:2,reps:0,durationSeconds:30}]});live.start();return live;};
const id=live=>live.data.exercises[0].sets[0].id;
const raw=e=>e.disk.get('fitfinder.live.v1');

test('objetivo explícito acotado, sin reinterpretar cronómetros anteriores ni aceptar metadatos parciales',()=>{
 const e=environment(),live=prepare(e),before=raw(e);for(const goal of [0,-1,3601,1.5,null,'5',Infinity,NaN])assert.equal(live.startSetTimer('ex-18',id(live),goal),false);assert.equal(raw(e),before);
 assert.equal(live.startSetTimer('ex-18',id(live)),true);assert.equal(live.data.setTimer.targetSeconds,undefined);assert.equal(live.data.setTimer.alarmId,undefined);assert.equal(live.settleSetCountdown(),'unchanged');live.discardSetTimer();live.startSetTimer('ex-18',id(live),5);
 for(const patch of [{targetSeconds:0},{targetSeconds:3.5},{alarmId:''},{alarmId:undefined},{noticeHandled:false},{noticeHandled:true},{elapsedMs:5001}]){const value=live.data;Object.assign(value.setTimer,patch);assert.equal(e.core.validLiveWorkout(value,new Set(ids)),false);}
});
test('llega a cero sin negativos, conserva valor manual y procesa una única vez el aviso durable',()=>{
 const e=environment(),live=prepare(e);live.startSetTimer('ex-18',id(live),5);e.advance(4999);assert.equal(live.setRemainingMs(),1);assert.equal(live.settleSetCountdown(),'unchanged');e.advance(1);assert.equal(live.setRemainingMs(),0);assert.equal(live.settleSetCountdown(),'saved');assert.equal(live.data.setTimer.noticeHandled,true);assert.equal(live.data.setTimer.runningSince,null);const before=raw(e);e.advance(20000);assert.equal(live.setElapsedMs(),5000);assert.equal(live.setRemainingMs(),0);assert.equal(live.settleSetCountdown(),'unchanged');assert.equal(raw(e),before);assert.equal(live.data.exercises[0].sets[0].durationSeconds,30);assert.equal(live.data.exercises[0].sets[0].completed,false);assert.equal(live.resumeSetTimer(),false);assert.equal(e.disk.has('fitfinder.training.v1'),false);
 assert.equal(live.applySetTimer(),true);assert.equal(live.data.exercises[0].sets[0].durationSeconds,5);assert.equal(live.data.exercises[0].sets[0].completed,false);
});
test('pausas y reanudación mantienen el objetivo fijo y no consumen el intervalo pausado',()=>{
 const e=environment(),live=prepare(e);live.startSetTimer('ex-18',id(live),10);e.advance(3500);live.pauseSetTimer();live.updateSet('ex-18',id(live),{durationSeconds:47});e.advance(20000);assert.equal(live.setRemainingMs(),6500);assert.equal(live.data.setTimer.targetSeconds,10);live.resumeSetTimer();e.advance(500);live.pause();e.advance(9000);assert.equal(live.setRemainingMs(),6000);live.resume();e.advance(1000);assert.equal(live.setRemainingMs(),6000);live.resumeSetTimer();e.advance(6000);assert.equal(live.settleSetCountdown(),'saved');assert.equal(live.data.exercises[0].sets[0].durationSeconds,47);
});
test('reinicio genera nueva identidad de aviso; descartar deja el valor manual y no escribe historia',()=>{
 const e=environment(),live=prepare(e);live.startSetTimer('ex-18',id(live),2);const first=live.data.setTimer.alarmId;e.advance(2000);live.settleSetCountdown();live.resetSetTimer();assert.notEqual(live.data.setTimer.alarmId,first);assert.equal(live.data.setTimer.noticeHandled,undefined);assert.equal(live.setRemainingMs(),2000);assert.equal(live.data.setTimer.runningSince,null);live.resumeSetTimer();e.advance(2000);assert.equal(live.settleSetCountdown(),'saved');live.discardSetTimer();assert.equal(live.data.exercises[0].sets[0].durationSeconds,30);assert.equal(e.disk.has('fitfinder.training.v1'),false);
});
test('recargar o importar una medición terminada la conserva pausada sin reemitir el aviso',()=>{
 const e=environment(),live=prepare(e);live.startSetTimer('ex-18',id(live),3);e.advance(3000);live.settleSetCountdown();const reopened=e.create();assert.equal(reopened.data.setTimer.noticeHandled,true);assert.equal(reopened.settleSetCountdown(),'unchanged');assert.equal(reopened.resumeSetTimer(),false);
 const active=environment(),running=prepare(active);running.startSetTimer('ex-18',id(running),4);active.advance(10000);const recovered=active.create();assert.equal(recovered.setRemainingMs(),0);assert.equal(recovered.settleSetCountdown(),'unchanged');assert.equal(recovered.data.setTimer.runningSince,null);assert.equal(recovered.data.exercises[0].sets[0].durationSeconds,30);
 const target=environment(),copy=target.create();assert.equal(copy.importData(recovered.data),true);assert.equal(copy.setRemainingMs(),0);assert.equal(copy.settleSetCountdown(),'unchanged');
});
test('lectora, instantánea antigua y cuota no pueden confirmar un segundo aviso ni pisar el disco',()=>{
 const e=environment(),live=prepare(e);live.startSetTimer('ex-18',id(live),3);e.advance(3000);const before=raw(e);e.revoke();assert.equal(live.settleSetCountdown(),'unchanged');assert.equal(raw(e),before);assert.equal(live.data.setTimer.noticeHandled,undefined);
 const blocked=environment(),draft=prepare(blocked);draft.startSetTimer('ex-18',id(draft),3);blocked.advance(3000);const disk=raw(blocked);blocked.deny();assert.equal(draft.settleSetCountdown(),'unsaved');assert.equal(raw(blocked),disk);assert.equal(draft.data.setTimer.noticeHandled,true);assert.equal(draft.settleSetCountdown(),'unchanged');
 const shared=environment(),a=prepare(shared);a.startSetTimer('ex-18',id(a),3);shared.advance(3000);const b=shared.create();const newer=raw(shared);assert.equal(a.settleSetCountdown(),'unchanged');assert.equal(raw(shared),newer);assert.equal(b.data.status,'interrupted');
});

test('aplicar antes de cero usa solo el tiempo transcurrido y cancela el futuro aviso de ese objetivo',()=>{
 const e=environment(),live=prepare(e);live.startSetTimer('ex-18',id(live),10);e.advance(2500);assert.equal(live.applySetTimer(),true);assert.equal(live.data.exercises[0].sets[0].durationSeconds,2);assert.equal(live.data.exercises[0].sets[0].completed,false);assert.equal(live.data.setTimer,undefined);e.advance(20000);assert.equal(live.settleSetCountdown(),'unchanged');assert.equal(e.disk.has('fitfinder.training.v1'),false);
});
