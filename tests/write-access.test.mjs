import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { randomUUID } from 'node:crypto';
const compile = file => ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function setup(mode='supported') {
 const disk=new Map(),events=new Map(),requests=[],cache=new Map(),timers=new Map();let nextTimer=0;
 const window={isSecureContext:true,setTimeout:callback=>{timers.set(++nextTimer,callback);return nextTimer;},clearTimeout:id=>timers.delete(id),addEventListener:(event,callback)=>events.set(event,callback),localStorage:{getItem:key=>disk.get(key)??null,setItem:(key,value)=>disk.set(key,value),removeItem:key=>disk.delete(key)}};
 const locks={request:(name,options,callback)=>new Promise((resolve,reject)=>{
  const entry={name,options,grant:lock=>Promise.resolve(callback(lock)).then(resolve,reject),reject};requests.push(entry);
  options.signal?.addEventListener('abort',()=>reject(new DOMException('aborted','AbortError')));
 })};
 const navigator=mode==='unsupported'?{}:{locks};if(mode==='getter-error')Object.defineProperty(navigator,'locks',{get:()=>{throw Error('denied');}});
 function load(url){if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(compile(url.href),{exports,require:path=>load(new URL(path+'.ts',url)),window,navigator,AbortController,DOMException,structuredClone,TextEncoder,crypto:{randomUUID}});return exports;}
 const storage=load(new URL('../src/services/storage.ts',import.meta.url));
 const access=load(new URL('../src/services/write-access.ts',import.meta.url));
 return {disk,events,requests,timers,storage,access,load:file=>load(new URL(file,import.meta.url))};
}
const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
test('la persistencia falla cerrada antes de inicializar y fuera de propiedad; lectura sigue disponible',()=>{
 const env=setup();env.disk.set('fitfinder.training.v1','{"original":true}');const original=[...env.disk];
 assert.equal(env.storage.canWriteData(),false);assert.equal(env.storage.writeStoredValue('fitfinder.training.v1',{}),false);assert.equal(env.storage.removeStoredValue('fitfinder.training.v1'),false);assert.equal(env.storage.recoverStoredTransaction(),false);assert.equal(env.storage.commitStoredTransaction([{key:'fitfinder.training.v1',expected:'{"original":true}',value:{}}]),false);
 assert.deepEqual([...env.disk],original);assert.equal(env.storage.readStoredValue('fitfinder.training.v1').value.original,true);
});
test('la capacidad solo existe dentro del callback del lock y se revoca sin esperar al desbloqueo',async()=>{
 const env=setup();env.access.initializeWriteAccess();assert.equal(env.requests.length,1);assert.equal(env.storage.canWriteData(),false);assert.equal(env.requests[0].options.ifAvailable,undefined);assert.ok(env.requests[0].options.signal);
 void env.requests[0].grant({name:'test'});await flush();assert.equal(env.storage.canWriteData(),true);assert.equal(env.access.writeState(),'editing');assert.equal(env.storage.writeStoredValue('fitfinder.favorites.v1',['ex-01']),true);
 env.access.releaseWriteAccess();assert.equal(env.storage.canWriteData(),false);assert.equal(env.storage.writeStoredValue('fitfinder.favorites.v1',[]),false);await flush();assert.equal(env.access.writeState(),'readonly');
});
test('espera explícita usa AbortSignal; cancelar o pagehide rechaza concesiones tardías',async()=>{
 const env=setup();env.access.initializeWriteAccess();await env.requests[0].grant(null);await flush();assert.equal(env.access.writeState(),'readonly');
 env.access.requestWriteAccess();assert.equal(env.access.writeState(),'waiting');assert.ok(env.requests[1].options.signal);assert.equal(env.requests[1].options.ifAvailable,undefined);
 env.access.cancelWriteRequest();await flush();assert.equal(env.requests[1].options.signal.aborted,true);assert.equal(env.access.writeState(),'readonly');
 void env.requests[1].grant({});await flush();assert.equal(env.storage.canWriteData(),false);
 env.access.requestWriteAccess();env.events.get('pagehide')();void env.requests[2].grant({});await flush();assert.equal(env.storage.canWriteData(),false);
});
for(const mode of ['unsupported','getter-error'])test(`API no disponible (${mode}) mantiene consulta sin escritura`,()=>{
 const env=setup(mode);env.access.initializeWriteAccess();assert.equal(env.access.writeState(),'unavailable');assert.equal(env.storage.canWriteData(),false);env.access.requestWriteAccess();assert.equal(env.requests.length,0);
});
test('rechazo del gestor después de conceder edición revoca la capacidad',async()=>{
 const env=setup();env.access.initializeWriteAccess();void env.requests[0].grant({});await flush();assert.equal(env.storage.canWriteData(),true);
 env.requests[0].reject(Error('lost-lock'));await flush();assert.equal(env.storage.canWriteData(),false);assert.equal(env.access.writeState(),'unavailable');
});
test('pagehide revoca el escritor y pageshow persistido vuelve a comprobar sin reutilizar permisos',async()=>{
 const env=setup();env.access.initializeWriteAccess();void env.requests[0].grant({});await flush();env.events.get('pagehide')();assert.equal(env.storage.canWriteData(),false);await flush();env.events.get('pageshow')({persisted:true});assert.equal(env.access.writeState(),'checking');assert.equal(env.storage.canWriteData(),false);await env.requests[1].grant(null);await flush();assert.equal(env.access.writeState(),'readonly');
});
test('los stores rechazan mutaciones antes de tocar memoria cuando se revoca la propiedad, incluido Live',()=>{
 const env=setup();let owned=true;env.storage.configureWriteAccess(()=>owned,()=> 'Solo consulta');
 const routine=env.load('../src/state/routines.ts').createRoutines(['ex-01']);const training=env.load('../src/state/training.ts').createTraining(['ex-01']);const favorites=env.load('../src/state/favorites.ts').createFavorites(['ex-01']);const live=env.load('../src/state/live-workout.ts').createLiveWorkout(['ex-01']);
 const id=routine.create('Plan').routineId;routine.add(id,'ex-01',3,12);live.prepare({name:'Live',items:[{exerciseId:'ex-01',sets:1,reps:10}]});live.start();const before=[...env.disk],draft=JSON.stringify(live.data);owned=false;
 assert.equal(routine.rename(id,'No guardar').ok,false);assert.equal(routine.list[0].name,'Plan');assert.equal(favorites.toggle('ex-01'),false);assert.equal(favorites.size,0);assert.equal(training.forget(),false);assert.equal(training.logWorkout({id:'s',name:'S',date:'2026-01-01',minutes:10,items:[{exerciseId:'ex-01',sets:3,reps:12,loadKg:0}]}),false);assert.equal(training.data.sessions.length,0);
 assert.equal(live.pause(),false);assert.equal(live.updateSet('ex-01',live.data.exercises[0].sets[0].id,{reps:99}),false);assert.equal(JSON.stringify(live.data),draft);env.load('../src/state/live-workout.ts').createLiveWorkout(['ex-01']);assert.deepEqual([...env.disk],before);
});

test('el plazo inicial cancela solo una solicitud no concedida; no deja permisos ni bloquea la lectura de Live',async()=>{
 const env=setup();env.access.initializeWriteAccess();let ready=false;env.access.writeAccessReady().then(()=>{ready=true;});assert.equal(ready,false);
 const timeout=[...env.timers.values()][0];timeout();await flush();assert.equal(env.access.writeState(),'readonly');assert.equal(ready,true);assert.equal(env.storage.canWriteData(),false);void env.requests[0].grant({});await flush();assert.equal(env.storage.canWriteData(),false);
 env.access.requestWriteAccess();void env.requests[1].grant({});await flush();assert.equal(env.storage.canWriteData(),true);assert.equal(env.timers.size,0);env.access.releaseWriteAccess();
});

test('recuperar Live cancelado no escribe sin propiedad ni sobre un original ilegible', () => {
 const env=setup();let owned=true;env.storage.configureWriteAccess(()=>owned,()=> 'Solo consulta');
 const core=env.load('../src/state/live-workout.ts');const live=core.createLiveWorkout(['ex-01']);
 live.prepare({name:'Recuperable',items:[{exerciseId:'ex-01',sets:1,reps:8}]});live.cancel();
 const disk=env.disk.get('fitfinder.live.v1'),before=JSON.stringify(live.data);owned=false;
 assert.equal(live.restoreCancelled(),false);assert.equal(JSON.stringify(live.data),before);assert.equal(env.disk.get('fitfinder.live.v1'),disk);
 owned=true;env.disk.set('fitfinder.live.v1','{corrupt');const unreadable=core.createLiveWorkout(['ex-01']);assert.equal(unreadable.restoreCancelled(),false);assert.equal(env.disk.get('fitfinder.live.v1'),'{corrupt');
});

test('reintentar Live pendiente exige propiedad sin descartar la copia en memoria',()=>{
 const e=setup();let owned=true;e.storage.configureWriteAccess(()=>owned,()=> 'Solo consulta');const core=e.load('../src/state/live-workout.ts'),live=core.createLiveWorkout(['ex-01']);live.prepare({name:'QA',items:[{exerciseId:'ex-01',sets:1,reps:8}]});const write=e.storage.writeStoredValue;e.storage.writeStoredValue=()=>false;live.setNotes('Pendiente');e.storage.writeStoredValue=write;const before=JSON.stringify(live.data),disk=e.disk.get('fitfinder.live.v1');owned=false;assert.equal(live.retrySave(),false);assert.equal(live.hasUnsavedChanges,true);assert.equal(JSON.stringify(live.data),before);assert.equal(e.disk.get('fitfinder.live.v1'),disk);owned=true;assert.equal(live.retrySave(),true);assert.equal(live.hasUnsavedChanges,false);
});
