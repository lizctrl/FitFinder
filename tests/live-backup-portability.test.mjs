import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { randomUUID } from 'node:crypto';
function environment() {
 const disk=new Map(),cache=new Map();let writable=true;
 function load(url){if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:path=>load(new URL(path+'.ts',url)),structuredClone,TextEncoder,crypto:{randomUUID},window:{localStorage:{getItem:key=>disk.get(key)??null,setItem:(key,value)=>disk.set(key,value),removeItem:key=>disk.delete(key)}}});if(url.pathname.endsWith('/services/storage.ts'))exports.configureWriteAccess(()=>writable,()=> 'Solo consulta');return exports;}
 const core=load(new URL('../src/state/live-workout.ts',import.meta.url)),backup=load(new URL('../src/services/live-backup.ts',import.meta.url));
 const ids=Array.from({length:20},(_,i)=>'ex-'+String(i+1).padStart(2,'0'));
 return {disk,core,backup,ids,allowed:new Set(ids),live:()=>core.createLiveWorkout(ids),readonly:()=>writable=false};
}
const plain=value=>JSON.parse(JSON.stringify(value));
test('respaldo cancelado conserva estado, ID, modalidades, notas y series sin modificar origen ni archivar',()=>{
 const e=environment(),live=e.live();live.prepare({name:'Cancelada',items:[{exerciseId:'ex-03',sets:2,reps:8,repSide:'each'},{exerciseId:'ex-18',sets:1,reps:0,durationSeconds:45}]});live.start();const set=live.data.exercises[0].sets[0];live.updateSet('ex-03',set.id,{loadKg:12,rpe:7,rir:2,notes:'Nota privada'});live.updateExercise('ex-03',{notes:'Cuidado',restSeconds:90});live.completeSet('ex-03',set.id);live.setNotes('Sesión personal');live.cancel();const before=plain(live.data),disk=e.disk.get('fitfinder.live.v1');e.readonly();const text=e.backup.serializeLiveBackup(live.data,e.allowed);const restored=e.backup.parseLiveBackup(text,e.allowed);assert.deepEqual(plain(restored),before);assert.equal(e.disk.get('fitfinder.live.v1'),disk);assert.equal(e.disk.has('fitfinder.training.v1'),false);assert.equal(live.importData(restored),false);
});
test('formatos v1 activos se conservan; copia detiene reloj y cronómetro sin convertir series',()=>{
 const e=environment(),live=e.live();live.prepare({name:'Activa',items:[{exerciseId:'ex-18',sets:1,reps:0,durationSeconds:30}]});live.start();live.startSetTimer('ex-18',live.data.exercises[0].sets[0].id,10);const before=plain(live.data);const parsed=e.backup.parseLiveBackup(e.backup.serializeLiveBackup(live.data,e.allowed),e.allowed);assert.equal(parsed.status,'interrupted');assert.equal(parsed.runningSince,null);assert.equal(parsed.setTimer.runningSince,null);assert.equal(parsed.exercises[0].sets[0].durationSeconds,30);assert.deepEqual(plain(live.data),before);
 const envelope={app:'fitfinder-live',version:1,exportedAt:new Date().toISOString(),workout:before};const legacy=e.backup.parseLiveBackup(JSON.stringify(envelope),e.allowed);assert.equal(legacy.status,'interrupted');assert.equal(legacy.setTimer.elapsedMs,before.setTimer.elapsedMs);
});
test('respaldo rechaza completadas, estados corruptos, archivos futuros y límite real en bytes',()=>{
 const e=environment(),live=e.live();live.prepare({name:'QA',items:[{exerciseId:'ex-01',sets:1,reps:8}]});const value=live.data;const text=e.backup.serializeLiveBackup(value,e.allowed);for(const update of [{version:999},{app:'other'},{exportedAt:new Date(Date.now()+600000).toISOString()},{workout:{...value,status:'completed'}},{workout:{...value,exercises:[]}}])assert.throws(()=>e.backup.parseLiveBackup(JSON.stringify({...JSON.parse(text),...update}),e.allowed));assert.throws(()=>e.backup.parseLiveBackup('x'.repeat(16*1024*1024+1),e.allowed),/16 MiB/);assert.equal(e.backup.liveBackupLimitLabel,'16 MiB');
 live.start();live.completeSet('ex-01',value.exercises[0].sets[0].id);const completed={...live.data,status:'completed',finishedAt:Date.now(),runningSince:null,rest:null};assert.throws(()=>e.backup.serializeLiveBackup(completed,e.allowed),/completados/);
});
test('sesión válida mayor de 1 MiB conserva todas las notas Unicode y sus mil series',()=>{
 const e=environment(),live=e.live();live.prepare({name:'Unicode',items:e.ids.map(exerciseId=>({exerciseId,sets:50,reps:['ex-18','ex-20'].includes(exerciseId)?0:8,...(['ex-18','ex-20'].includes(exerciseId)&&{durationSeconds:30})}))});const value=live.data;for(const exercise of value.exercises)for(const set of exercise.sets)set.notes='漢'.repeat(300);assert.equal(e.core.validLiveWorkout(value,e.allowed),true);const text=e.backup.serializeLiveBackup(value,e.allowed);assert.ok(new TextEncoder().encode(text).length>1024*1024);const result=e.backup.parseLiveBackup(text,e.allowed);assert.deepEqual(plain(result.exercises),plain(value.exercises));
});
