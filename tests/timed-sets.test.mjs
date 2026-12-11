import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
import ts from 'typescript';
function environment(initial={}) {
 const disk=new Map(Object.entries(initial)),cache=new Map();let denied=false;
 function load(path){const url=new URL(path,import.meta.url);if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:p=>load(new URL(p+'.ts',url).href),structuredClone,TextEncoder,crypto:{randomUUID},window:{localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(denied)throw Error('quota');disk.set(k,v);},removeItem:k=>disk.delete(k)}}});if(url.pathname.endsWith('/services/storage.ts'))exports.configureWriteAccess(()=>true,()=> 'Prueba');return exports;}
 return {load,disk,deny:()=>{denied=true;}};
}
const ids=['ex-01','ex-18','ex-20'];
const date='2026-01-02';
const timed=(seconds=30)=>({reps:0,durationSeconds:seconds,loadKg:10,kind:'work'});
const session=()=>({id:'timed',name:'Core',date,minutes:12,items:[{exerciseId:'ex-18',sets:2,reps:0,loadKg:10,setDetails:[timed(25),timed(40)]}]});
const plain=v=>JSON.parse(JSON.stringify(v));

test('duración es explícita, entera y acotada; no admite doble unidad ni ejercicio dinámico',()=>{
 const e=environment(),{validSession}=e.load('../src/state/training.ts');
 assert.equal(validSession(session(),new Set(ids)),true);
 for(const value of [0,-1,3601,1.5,null,'30',NaN,Infinity]){const v=session();v.items[0].setDetails[0].durationSeconds=value;assert.equal(validSession(v,new Set(ids)),false);}
 for(const patch of [{reps:30},{exerciseId:'ex-01'},{setDetails:undefined},{setDetails:[timed(),{reps:12,loadKg:0,kind:'work'}]}]){const v=session();Object.assign(v.items[0],patch);assert.equal(validSession(v,new Set(ids)),false);}
 const v=session();v.items[0].setDetails[0].reps=20;assert.equal(validSession(v,new Set(ids)),false);
});
test('guardar, corregir, deshacer y recargar preserva segundos variables y los agregados anteriores',()=>{
 const e=environment(),{createTraining}=e.load('../src/state/training.ts'),store=createTraining(ids);
 const legacy={...session(),id:'old',items:[{exerciseId:'ex-18',sets:3,reps:12,loadKg:0}]};assert.equal(store.logWorkout(legacy),true);assert.equal(store.logWorkout(session()),true);
 const previous=store.data.sessions[1].items[0],details=[timed(15),timed(55)];
 assert.equal(store.updateDetailedRecord('timed','ex-18',details,previous),true);assert.equal(createTraining(ids).data.sessions[1].items[0].setDetails[1].durationSeconds,55);
 assert.equal(store.updateRecord('timed','ex-18',previous.sets,previous.reps,previous.loadKg,previous.setDetails,store.data.sessions[1].items[0]),true);
 assert.deepEqual(plain(store.data.sessions[1]),session());assert.deepEqual(plain(store.data.sessions[0]),legacy);
 assert.equal(store.updateRecord('timed','ex-18',2,0,10),false);
});
test('Live prepara, añade, valida, guarda y repite segundos sin inferirlos de historia antigua',()=>{
 const e=environment(),core=e.load('../src/state/live-workout.ts'),training=e.load('../src/state/training.ts').createTraining(ids),live=core.createLiveWorkout(ids);
 assert.equal(live.prepare({name:'Core',items:[{exerciseId:'ex-20',sets:2,reps:0,durationSeconds:35}]}),true);
 const first=live.data.exercises[0].sets[0].id;
 assert.equal(live.updateSet('ex-20',first,{durationSeconds:0}),false);
 assert.equal(live.updateSet('ex-20',first,{durationSeconds:45}),true);assert.equal(live.addSet('ex-20'),true);assert.equal(live.data.exercises[0].sets[2].durationSeconds,35);
 live.start();live.completeSet('ex-20',first);assert.equal(live.useDuration('ex-20'),false);assert.equal(live.finish(training),true);
 assert.equal(training.data.sessions[0].items[0].setDetails[0].durationSeconds,45);assert.equal(live.repeat(training.data.sessions[0],training),true);assert.equal(live.data.exercises[0].sets[0].durationSeconds,45);live.cancel();
 const old={...session(),id:'legacy',items:[{exerciseId:'ex-18',sets:1,reps:12,loadKg:0}]};training.logWorkout(old);assert.equal(live.repeat(training.data.sessions[1],training),true);assert.equal(live.data.exercises[0].sets[0].reps,12);assert.equal(live.data.exercises[0].sets[0].durationSeconds,undefined);
 assert.equal(live.useDuration('ex-18'),true);assert.equal(live.data.exercises[0].sets[0].durationSeconds,30);assert.deepEqual(plain(training.data.sessions[1]),old);
});
test('analítica separa segundos, repeticiones y volumen; no crea PR de carga para isométricos',()=>{
 const e=environment(),types=e.load('../src/types/training.ts'),{buildProgressAnalytics}=e.load('../src/assistant/progress-analytics.ts');
 const value=session();value.items.push({exerciseId:'ex-01',sets:2,reps:10,loadKg:20});
 assert.equal(types.itemRepCount(value.items[0]),0);assert.equal(types.itemVolumeKg(value.items[0]),0);assert.equal(types.itemDurationSeconds(value.items[0]),65);assert.equal(types.itemBestWorkSet(value.items[0]).sets,0);
 const catalogue=ids.map(id=>({id,name:id,muscleGroup:id==='ex-01'?'Piernas':'Core'}));const a=buildProgressAnalytics([value],catalogue,'7',date);
 assert.equal(a.summary.holdSeconds,65);assert.equal(a.summary.reps,20);assert.equal(a.summary.volumeKg,400);assert.equal(a.summary.sets,4);assert.equal(a.exercises.find(ex=>ex.id==='ex-18').personalRecordCount,0);assert.equal(a.quality.excludedItems,0);
 value.items[0].setDetails[1].durationSeconds=50;assert.equal(buildProgressAnalytics([value],catalogue,'7',date).summary.holdSeconds,75);
});
test('respaldo integral y partes conservan tiempos, planes y registros antiguos sin truncarlos',()=>{
 const e=environment(),backup=e.load('../src/services/backup.ts'),parts=e.load('../src/services/backup-parts.ts');
 const routine={id:'r',name:'Plan',items:[{exerciseId:'ex-20',sets:2,reps:0,durationSeconds:35}]};
 const data=backup.createBackup([], [routine], {version:1,preferences:null,sessions:[session(),...Array.from({length:4},(_,i)=>({...session(),id:`timed-${i}`})),{...session(),id:'old',items:[{exerciseId:'ex-18',sets:1,reps:12,loadKg:0}]}]});
 const parsed=backup.parseBackup(JSON.stringify(data),ids);assert.equal(parsed.ok,true);assert.deepEqual(plain(parsed.data),plain(data));
 const files=parts.backupFiles(data,1000);assert.ok(files.length>1);const result=parts.parseBackupFiles(files.reverse().map(f=>f.text),ids);assert.equal(result.ok,true);assert.deepEqual(plain(result.data.training),plain(data.training));assert.deepEqual(plain(result.data.routines),plain(data.routines));
 assert.notEqual(backup.routineSignature(routine),backup.routineSignature({...routine,items:[{...routine.items[0],durationSeconds:60}]}));
});
test('planes guardan segundos sin transformar los planes antiguos y un fallo de cuota conserva el borrador',()=>{
 const e=environment(),{createRoutines}=e.load('../src/state/routines.ts');const plans=createRoutines(ids),r=plans.create('Core').routineId;
 plans.add(r,'ex-18',2,12);const before=e.disk.get('fitfinder.routines.v1');assert.equal(createRoutines(ids).list[0].items[0].durationSeconds,undefined);
 plans.update(r,'ex-18',2,0,undefined,60,45);assert.equal(createRoutines(ids).list[0].items[0].durationSeconds,45);assert.notEqual(before,e.disk.get('fitfinder.routines.v1'));
 e.deny();assert.equal(plans.update(r,'ex-18',2,0,undefined,60,70).ok,true);assert.equal(plans.list[0].items[0].durationSeconds,70);assert.equal(createRoutines(ids).list[0].items[0].durationSeconds,45);
});

test('comparación no resta repeticiones y segundos de un mismo ejercicio; diario suma solo tiempo explícito',()=>{
 const e=environment(),{compareSessions}=e.load('../src/assistant/session-comparison.ts'),{sessionDigest}=e.load('../src/assistant/session-diary.ts');const old={...session(),id:'old',items:[{exerciseId:'ex-18',sets:2,reps:12,loadKg:0}]};
 const result=compareSessions(old,session());assert.equal(result.exercises[0].measurementChanged,true);assert.equal(result.exercises[0].difference,null);assert.equal(result.totalsA.reps,24);assert.equal(result.totalsB.holdSeconds,65);assert.equal(sessionDigest(old).holdSeconds,0);
});
test('corrección temporal obsoleta y guardado sin cuota no pisan la historia más reciente',()=>{
 const e=environment(),{createTraining}=e.load('../src/state/training.ts'),a=createTraining(ids);a.logWorkout(session());const before=a.data.sessions[0].items[0],b=createTraining(ids);assert.equal(b.updateDetailedRecord('timed','ex-18',[timed(50)],before),true);const current=e.disk.get('fitfinder.training.v1');assert.equal(a.updateDetailedRecord('timed','ex-18',[timed(80)],before),false);assert.equal(e.disk.get('fitfinder.training.v1'),current);
 const c=createTraining(ids);e.deny();assert.equal(c.updateDetailedRecord('timed','ex-18',[timed(70)],c.data.sessions[0].items[0]),true);assert.equal(c.data.sessions[0].items[0].setDetails[0].durationSeconds,70);assert.equal(e.disk.get('fitfinder.training.v1'),current);
});
