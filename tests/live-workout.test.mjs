import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
import ts from 'typescript';

function setup(initial) {
  const storage = new Map(initial ? Object.entries(initial) : []);
  const cache = new Map();
  let blocked = false;
  let time = new Date('2026-01-02T12:00:00Z').getTime();
  function load(url) {
    if (cache.has(url.href)) return cache.get(url.href);
    const exports = {}; cache.set(url.href, exports);
    const code = ts.transpileModule(fs.readFileSync(url, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    vm.runInNewContext(code, { exports, require: p => load(new URL(p + '.ts', url)), structuredClone, crypto: { randomUUID }, window: { localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => { if (blocked === true || blocked === key) throw Error('quota'); storage.set(key, value); },
      removeItem: key => storage.delete(key),
    } } }); if (url.pathname.endsWith('/services/storage.ts')) exports.configureWriteAccess(() => true, () => 'Prueba de dominio'); return exports;
  }
  const core = load(new URL('../src/state/live-workout.ts', import.meta.url));
  const training = load(new URL('../src/state/training.ts', import.meta.url));
  return { core, storage, create: () => core.createLiveWorkout(['ex-1', 'ex-2', 'ex-3'], () => time), training: () => training.createTraining(['ex-1', 'ex-2', 'ex-3']), block: value => blocked = value, advance: ms => time += ms, now: () => time };
}
const plan = () => ({ name: 'Piernas', items: [{ exerciseId: 'ex-1', sets: 2, reps: 12, restSeconds: 90 }] });
const plain = value => JSON.parse(JSON.stringify(value));

test('live: prepared/running/paused/resumed timers use epoch time and immutable copies', () => {
  const env = setup(); const live = env.create();
  assert.equal(live.prepare(plan()), true); assert.equal(live.data.status, 'prepared');
  assert.equal(live.prepare(plan()), false); assert.equal(live.resume(), false);
  const draft = live.data; draft.name = 'Changed'; assert.equal(live.data.name, 'Piernas');
  assert.equal(live.start(), true); env.advance(12500); assert.equal(live.elapsedMs(), 12500);
  assert.equal(live.pause(), true); env.advance(3600000); assert.equal(live.elapsedMs(), 12500);
  assert.equal(live.resume(), true); env.advance(2500); assert.equal(live.elapsedMs(), 15000);
  assert.equal(live.cancel(), true); assert.equal(live.data.status, 'cancelled');
  assert.equal(live.start(), false); assert.equal(live.prepare(plan()), true);
});

test('live: rest completion, pause, resume and adjustment remain accurate after background time', () => {
  const env = setup(); const live = env.create(); live.prepare(plan()); live.start();
  const first = live.data.exercises[0].sets[0].id;
  assert.equal(live.completeSet('ex-1', first), true); assert.equal(live.completeSet('ex-1', first), false);
  env.advance(25000); assert.equal(live.restRemainingMs(), 65000);
  live.pauseRest(); env.advance(200000); assert.equal(live.restRemainingMs(), 65000);
  live.adjustRest(-15); assert.equal(live.restRemainingMs(), 50000);
  live.resumeRest(); env.advance(10000); assert.equal(live.restRemainingMs(), 40000);
  live.pause(); env.advance(100000); assert.equal(live.restRemainingMs(), 40000);
  live.resume(); env.advance(45000); assert.equal(live.restRemainingMs(), 0);
  assert.equal(live.adjustRest(15), true); assert.equal(live.restRemainingMs(), 15000);
  assert.equal(live.startRest(Infinity), false);
});

test('live: reopening running sessions recovers as interrupted without timer intervals', () => {
  const env = setup(); const live = env.create(); live.prepare(plan()); live.start(); live.startRest(90);
  env.advance(30000); const reopened = env.create();
  assert.equal(reopened.data.status, 'interrupted'); assert.equal(reopened.elapsedMs(), 30000); assert.equal(reopened.restRemainingMs(), 60000);
  env.advance(600000); assert.equal(reopened.elapsedMs(), 30000);
  assert.equal(reopened.resume(), true); env.advance(5000); assert.equal(reopened.elapsedMs(), 35000);
  assert.equal(live.pause(), false); assert.match(live.warning, /Otra pestaña/);
});

test('live: exercise and set editing is bounded, real catalog only, replacement protects completed data', () => {
  const env = setup(); const live = env.create(); live.prepare(plan());
  assert.equal(live.addExercise('unknown'), false); assert.equal(live.addExercise('ex-1'), false);
  assert.equal(live.addExercise('ex-2'), true); assert.equal(live.moveExercise('ex-2', -1), true);
  assert.equal(live.data.exercises[0].exerciseId, 'ex-2');
  assert.equal(live.replaceExercise('ex-2', 'ex-3'), true);
  assert.equal(live.updateExercise('ex-3', { restSeconds: -1 }), false);
  assert.equal(live.updateExercise('ex-3', { notes: 'Control', restSeconds: 120 }), true);
  const setId = live.data.exercises[0].sets[0].id;
  assert.equal(live.updateSet('ex-3', setId, { reps: 0 }), false);
  assert.equal(live.updateSet('ex-3', setId, { loadKg: NaN }), false);
  assert.equal(live.updateSet('ex-3', setId, { rpe: 11 }), false);
  assert.equal(live.updateSet('ex-3', setId, { rir: 1.5 }), false);
  assert.equal(live.updateSet('ex-3', setId, { loadKg: 25, kind: 'warmup', rpe: 6.5, rir: 3, notes: 'Suave' }), true);
  live.start(); live.completeSet('ex-3', setId);
  assert.equal(live.replaceExercise('ex-3', 'ex-2'), false);
  assert.equal(live.addSet('ex-3'), true); const added = live.data.exercises[0].sets[1].id;
  assert.equal(live.removeSet('ex-3', added), true); assert.equal(live.removeSet('ex-3', setId), false);
  assert.equal(live.removeExercise('ex-1'), true); assert.equal(live.removeExercise('ex-3'), false);
});

test('live: kg/lb conversion is reversible without rounding canonical kilograms', () => {
  const { core } = setup();
  assert.equal(core.loadToKg(100, 'lb'), 45.359237);
  assert.ok(Math.abs(core.loadFromKg(core.loadToKg(137.25, 'lb'), 'lb') - 137.25) < 1e-10);
  assert.equal(core.loadToKg(22.5, 'kg'), 22.5);
});

test('live: finalization writes exact completed sets once, including warmups/notes/effort', () => {
  const env = setup(); const live = env.create(); const training = env.training(); live.prepare(plan()); live.start();
  const [a,b] = live.data.exercises[0].sets;
  live.updateSet('ex-1', a.id, { reps: 15, loadKg: 10, kind: 'warmup', notes: 'Preparación' }); live.completeSet('ex-1', a.id);
  live.updateSet('ex-1', b.id, { reps: 8, loadKg: 25.5, rpe: 8, rir: 2 }); live.completeSet('ex-1', b.id);
  live.setNotes('Sesión cómoda'); env.advance(123000);
  assert.equal(live.finish(training), true); assert.equal(live.data.status, 'completed'); assert.equal(training.data.sessions.length, 1);
  const saved = training.data.sessions[0]; assert.equal(saved.durationSeconds, 123); assert.equal(saved.notes, 'Sesión cómoda');
  assert.deepEqual(plain(saved.items[0].setDetails), [{ reps: 15, loadKg: 10, kind: 'warmup', note: 'Preparación' }, { reps: 8, loadKg: 25.5, kind: 'work', rpe: 8, rir: 2 }]);
  assert.equal(live.finish(training), true); assert.equal(training.data.sessions.length, 1);
  assert.equal(env.training().data.sessions.length, 1);
});

test('live: cannot finish empty or cancelled sessions and preserves active state on failed archive', () => {
  const env = setup(); const live = env.create(); const training = env.training(); live.prepare(plan()); live.start();
  assert.equal(live.finish(training), false); assert.equal(live.data.status, 'running');
  live.completeSet('ex-1', live.data.exercises[0].sets[0].id);
  const corrupt = env.training(); corrupt.forget();
  env.storage.set('fitfinder.training.v1', '{invalid');
  assert.equal(live.finish(env.training()), false); assert.equal(live.data.status, 'running');
  live.cancel(); assert.equal(live.finish(training), false);
});

test('live: quota errors keep successive edits in memory and exportable until saving recovers', () => {
  const env = setup(); const live = env.create(); live.prepare(plan()); live.start(); env.block(true);
  assert.equal(live.setNotes('Primera edición'), true); assert.match(live.warning, /no se pudo guardar/);
  assert.equal(live.setNotes('Segunda edición'), true); assert.equal(live.data.notes, 'Segunda edición');
  const id = live.data.exercises[0].sets[0].id;
  assert.equal(live.updateSet('ex-1', id, { loadKg: 45 }), true); assert.equal(live.data.notes, 'Segunda edición');
  env.block(false); assert.equal(live.pause(), true); assert.equal(env.create().data.notes, 'Segunda edición');
});

test('live: archive succeeds but active persistence fails; reload retry never duplicates', () => {
  const env = setup(); const live = env.create(); live.prepare(plan()); live.start(); const training = env.training();
  live.completeSet('ex-1', live.data.exercises[0].sets[0].id); live.updateExercise('ex-1', { notes: 'Posición estable' }); env.advance(60000); env.block(env.core.LIVE_WORKOUT_KEY);
  assert.equal(live.finish(training), true); assert.equal(training.data.sessions.length, 1); assert.match(live.warning, /no se pudo guardar/);
  env.block(false); env.advance(120000); const reopened = env.create();
  assert.equal(reopened.data.status, 'interrupted'); assert.equal(reopened.finish(env.training()), true);
  assert.equal(env.training().data.sessions.length, 1); assert.equal(reopened.data.status, 'completed');
});

test('live: validates corrupted structures and protects unreadable original storage', () => {
  const env = setup(); const live = env.create(); live.prepare(plan());
  const valid = live.data; assert.equal(env.core.validLiveWorkout(valid, new Set(['ex-1'])), true);
  for (const change of [{ exercises: [] }, { status: 'running' }, { elapsedMs: -1 }, { date: '2999-01-01' }, { unit: 'oz' }, { unit: ['kg'] }, { status: ['prepared'] }, { preparedAt: Date.now() + 3600000 }, { revision: NaN }, { notes: 'x'.repeat(1001) }]) {
    assert.equal(env.core.validLiveWorkout({ ...valid, ...change }, new Set(['ex-1'])), false);
  }
  env.storage.set(env.core.LIVE_WORKOUT_KEY, '{bad'); const broken = env.create();
  assert.equal(broken.readable, false); assert.equal(broken.prepare(plan()), false); assert.equal(env.storage.get(env.core.LIVE_WORKOUT_KEY), '{bad');
});

test('live: import preserves active session, copies data and recovers imported running state', () => {
  const env = setup(); const original = env.create(); original.prepare(plan()); original.start(); env.advance(1000);
  const exported = original.data; const targetEnv = setup(); const target = targetEnv.create();
  assert.equal(target.canImport(exported), true); assert.equal(target.importData(exported), true); assert.equal(target.data.status, 'interrupted');
  exported.name = 'Changed'; assert.equal(target.data.name, 'Piernas');
  assert.equal(target.canImport(original.data), false); assert.equal(target.importData(original.data), false);
  target.cancel(); assert.equal(target.canImport(original.data), true);
});

test('live: backward clock changes never produce negative durations and excessive sessions are recoverable', () => {
  const env = setup(); const live = env.create(); live.prepare(plan()); live.start(); live.startRest(90);
  env.advance(-5000); assert.equal(live.elapsedMs(), 0); assert.equal(live.restRemainingMs(), 90000);
  env.advance(6 * 60 * 60 * 1000); live.completeSet('ex-1', live.data.exercises[0].sets[0].id);
  assert.equal(live.finish(env.training()), false); assert.match(live.warning, /cinco horas/); assert.equal(live.isActive, true);
});

test('live: archive-only write failure keeps session active and retries durably without duplicates', () => {
  const env = setup(); const live = env.create(); const training = env.training(); live.prepare(plan()); live.start();
  live.completeSet('ex-1', live.data.exercises[0].sets[0].id); env.block('fitfinder.training.v1');
  assert.equal(live.finish(training), false); assert.equal(live.data.status, 'running'); assert.match(live.warning, /registro final/);
  assert.equal(training.data.sessions.length, 1); env.block(false);
  assert.equal(live.finish(training), true); assert.equal(live.data.status, 'completed'); assert.equal(env.training().data.sessions.length, 1);
});

test('live: finalizing with stale history never overwrites another tab records', () => {
  const env = setup(); const live = env.create(); const stale = env.training(); live.prepare(plan()); live.start();
  live.completeSet('ex-1', live.data.exercises[0].sets[0].id);
  env.training().logWorkout({ id: 'other-tab', name: 'Otra sesión', date: '2026-01-01', minutes: 10, items: [{ exerciseId: 'ex-2', sets: 3, reps: 12, loadKg: 10 }] });
  assert.equal(live.finish(stale), false); assert.match(live.warning, /otra pestaña/);
  assert.equal(env.training().data.sessions[0].id, 'other-tab');
  assert.equal(live.finish(env.training()), true); assert.equal(env.training().data.sessions.length, 2);
});

test('live: restoration preview cannot overwrite a session created in another tab afterward', () => {
  const sourceEnv = setup(); const source = sourceEnv.create(); source.prepare(plan());
  const incoming = source.data;
  for (const terminal of [false, true]) {
    for (const usePreflight of [false, true]) {
      const env = setup(); const target = env.create();
      if (terminal) { target.prepare(plan()); target.cancel(); }
      assert.equal(target.canImport(incoming), true);
      const other = env.create(); assert.equal(other.prepare({ ...plan(), name: 'Otra pestaña' }), true); other.start();
      const saved = env.storage.get(env.core.LIVE_WORKOUT_KEY);
      if (usePreflight) assert.equal(target.canImport(incoming), false);
      assert.equal(target.importData(incoming), false);
      assert.equal(env.storage.get(env.core.LIVE_WORKOUT_KEY), saved);
      assert.notEqual(target.data?.id, other.data.id);
      assert.equal(target.importData(incoming), false);
      assert.equal(env.storage.get(env.core.LIVE_WORKOUT_KEY), saved);
      assert.equal(target.data?.status, terminal ? 'cancelled' : undefined);
      assert.match(target.warning, /Otra pestaña/);
    }
  }
});

const repeatRecord = () => ({id:'past',date:'2026-01-01',name:'Piernas anterior',minutes:30,source:'old-plan/old-group',durationSeconds:1800,notes:'Nota de ayer',items:[{exerciseId:'ex-1',sets:2,reps:10,loadKg:45.359237,notes:'Sensación anterior',setDetails:[{reps:10,loadKg:5,kind:'warmup',rpe:3,note:'Anterior'},{reps:8,loadKg:45.359237,kind:'work',rpe:8,rir:2}]}]});
function repeatEnv(record=repeatRecord()) {return setup({'fitfinder.training.v1':JSON.stringify({version:1,preferences:null,sessions:[record]})});}
test('repeat copies exact variable sets but resets completion, effort, notes, clocks and plan attribution',()=>{
 const env=repeatEnv(),training=env.training(),live=env.create(),original=JSON.stringify(training.data);
 assert.equal(live.repeat(training.data.sessions[0],training),true);
 const draft=live.data;assert.notEqual(draft.id,'past');assert.equal(draft.date,'2026-01-02');assert.equal(draft.status,'prepared');assert.equal(draft.source,'history:past');assert.equal(draft.elapsedMs,0);assert.equal(draft.startedAt,null);assert.equal(draft.rest,null);assert.equal(draft.notes,'');assert.equal(draft.exercises[0].restSeconds,60);assert.equal(draft.exercises[0].notes,'');
 assert.deepEqual(plain(draft.exercises[0].sets.map(({reps,loadKg,kind,completed,rpe,rir,notes})=>({reps,loadKg,kind,completed,rpe,rir,notes}))),[{reps:10,loadKg:5,kind:'warmup',completed:false,notes:''},{reps:8,loadKg:45.359237,kind:'work',completed:false,notes:''}]);
 assert.equal(JSON.stringify(training.data),original);draft.exercises[0].sets[0].loadKg=999;assert.equal(live.data.exercises[0].sets[0].loadKg,5);
 assert.equal(new Set(live.data.exercises[0].sets.map(s=>s.id)).size,2);
 assert.equal(env.create().data.id,live.data.id);
});
test('repeat expands legacy aggregates explicitly and requires a separate start and completion',()=>{
 const record=repeatRecord();delete record.items[0].setDetails;const env=repeatEnv(record),training=env.training(),live=env.create();
 assert.equal(live.repeat(training.data.sessions[0],training),true);assert.equal(live.data.exercises[0].sets.every(s=>s.loadKg===45.359237&&s.reps===10&&s.kind==='work'&&!s.completed),true);
 assert.equal(env.core.completedLiveSession(live.data),null);assert.equal(live.start(),true);assert.equal(live.completeSet('ex-1',live.data.exercises[0].sets[0].id),true);assert.equal(live.finish(training),true);assert.equal(training.data.sessions.length,2);assert.equal(training.data.sessions[0].id,'past');
});
test('repeat rejects active drafts, stale previews, invalid inputs and sequential cross-tab history changes',()=>{
 const env=repeatEnv(),training=env.training(),live=env.create(),record=training.data.sessions[0];
 const stale=structuredClone(record);stale.items[0].setDetails[0].loadKg=999;assert.equal(live.repeat(stale,training),false);assert.equal(live.data,null);
 assert.equal(live.repeat(undefined,training),false);
 live.prepare(plan());const raw=env.storage.get('fitfinder.live.v1');assert.equal(live.repeat(record,training),false);assert.equal(env.storage.get('fitfinder.live.v1'),raw);live.cancel();
 const changed=JSON.parse(env.storage.get('fitfinder.training.v1'));changed.sessions[0].items[0].setDetails[0].reps=9;env.storage.set('fitfinder.training.v1',JSON.stringify(changed));assert.equal(live.repeat(record,training),false);assert.match(live.warning,/historial guardado cambió/);
 const broken=repeatEnv();broken.storage.set('fitfinder.training.v1','{broken');assert.equal(broken.create().repeat(record,training),false);
});
test('repeat keeps the prepared copy in memory when persistence fails and reports the warning',()=>{
 const env=repeatEnv(),training=env.training(),live=env.create();env.block('fitfinder.live.v1');assert.equal(live.repeat(training.data.sessions[0],training),true);assert.equal(live.data.status,'prepared');assert.match(live.warning,/no se pudo guardar/);assert.equal(env.storage.has('fitfinder.live.v1'),false);assert.equal(training.data.sessions.length,1);
});

test('repeat no interpreta un aviso previo de cuota como permiso para copiar historial obsoleto',()=>{
 const env=repeatEnv(),training=env.training();const original=training.data.sessions[0];
 env.block('fitfinder.training.v1');assert.equal(training.updateRecord(original.id,original.items[0].exerciseId,2,9,10),true);assert.ok(training.warning);env.block(false);
 const preview=training.data.sessions[0];const changed=JSON.parse(env.storage.get('fitfinder.training.v1'));changed.sessions[0].name='Otra pestaña';env.storage.set('fitfinder.training.v1',JSON.stringify(changed));
 const live=env.create();assert.equal(live.repeat(preview,training),false);assert.equal(live.data,null);assert.match(live.warning,/historial guardado cambió/);assert.equal(env.storage.get('fitfinder.live.v1'),undefined);
});

test('live: copiar valores pendientes usa una revisión y conserva completadas y metadatos',()=>{
 const env=setup(),live=env.create();live.prepare({name:'Copia',items:[{exerciseId:'ex-1',sets:3,reps:12}]});live.start();const [a,b,c]=live.data.exercises[0].sets;live.updateSet('ex-1',a.id,{reps:5,loadKg:9});live.completeSet('ex-1',a.id);live.updateSet('ex-1',b.id,{kind:'warmup',notes:'Conservar',rpe:6});const before=live.data;
 assert.equal(live.copyPendingValues('ex-1',{reps:8,loadKg:12.5}),true);const after=live.data;assert.equal(after.revision,before.revision+1);assert.deepEqual(plain(after.exercises[0].sets[0]),plain(before.exercises[0].sets[0]));for(const set of after.exercises[0].sets.slice(1)){assert.equal(set.reps,8);assert.equal(set.loadKg,12.5);assert.equal(set.completed,false);}assert.equal(after.exercises[0].sets[1].kind,'warmup');assert.equal(after.exercises[0].sets[1].notes,'Conservar');assert.equal(after.exercises[0].sets[1].rpe,6);assert.equal(after.rest.startedAt,before.rest.startedAt);
 const snapshot=JSON.stringify(live.data);for(const values of [{reps:0,loadKg:1},{reps:8,loadKg:Infinity},{reps:0,durationSeconds:30,loadKg:0},{reps:8,loadKg:1,repSide:'left'}])assert.equal(live.copyPendingValues('ex-1',values),false);assert.equal(JSON.stringify(live.data),snapshot);
});
test('live: copia con cuota mantiene todas las pendientes en memoria y ninguna parcialmente en disco; conflicto no copia',()=>{
 const env=setup(),live=env.create();live.prepare(plan());const before=env.storage.get('fitfinder.live.v1');env.block('fitfinder.live.v1');assert.equal(live.copyPendingValues('ex-1',{reps:7,loadKg:14}),true);assert.equal(env.storage.get('fitfinder.live.v1'),before);assert.ok(live.warning);assert.ok(live.data.exercises[0].sets.every(s=>s.reps===7&&s.loadKg===14));
 const other=setup(),first=other.create();first.prepare(plan());const stale=other.create();first.updateSet('ex-1',first.data.exercises[0].sets[0].id,{reps:9});const disk=other.storage.get('fitfinder.live.v1'),memory=JSON.stringify(stale.data);assert.equal(stale.copyPendingValues('ex-1',{reps:6,loadKg:5}),false);assert.equal(other.storage.get('fitfinder.live.v1'),disk);assert.equal(JSON.stringify(stale.data),memory);
});

test('live: deshacer eliminación recupera series y orden exactos sin rebobinar reloj ni revisiones',()=>{
 const e=setup(),live=e.create();live.prepare({name:'Recuperar',items:[...plan().items,{exerciseId:'ex-2',sets:2,reps:8}]});live.start();const sets=live.data.exercises[0].sets;live.updateSet('ex-1',sets[0].id,{notes:'Original',kind:'warmup',rpe:7,loadKg:12.25});live.completeSet('ex-1',sets[0].id);const before=live.data;assert.equal(live.removeSet('ex-1',sets[0].id),true);const revision=live.data.revision;assert.equal(live.canUndoRemoval,true);e.advance(10000);assert.equal(live.undoRemoval(),true);assert.equal(live.data.revision,revision+1);assert.deepEqual(plain(live.data.exercises),plain(before.exercises));assert.equal(live.elapsedMs(),10000);assert.deepEqual(plain(live.data.rest),plain(before.rest));assert.equal(live.canUndoRemoval,false);assert.equal(live.undoRemoval(),false);
 assert.equal(live.removeExercise('ex-1'),true);assert.equal(live.undoRemoval(),true);assert.deepEqual(plain(live.data.exercises),plain(before.exercises));assert.equal(e.storage.has('fitfinder.training.v1'),false);
});
test('live: solo última eliminación se deshace; edición, recarga y conflicto no se sobreescriben',()=>{
 const e=setup(),live=e.create();live.prepare({name:'Pasos',items:[{exerciseId:'ex-1',sets:3,reps:12}]});const original=live.data.exercises[0].sets;live.removeSet('ex-1',original[0].id);live.removeSet('ex-1',original[1].id);assert.equal(live.undoRemoval(),true);assert.deepEqual(live.data.exercises[0].sets.map(s=>s.id),original.slice(1).map(s=>s.id));live.removeSet('ex-1',original[1].id);live.setNotes('Conservar edición');const disk=e.storage.get('fitfinder.live.v1');assert.equal(live.canUndoRemoval,false);assert.equal(live.undoRemoval(),false);assert.equal(e.storage.get('fitfinder.live.v1'),disk);
 live.addSet('ex-1');live.removeSet('ex-1',live.data.exercises[0].sets[0].id);const reloaded=e.create();assert.equal(reloaded.canUndoRemoval,false);reloaded.setNotes('Otra visita');const changed=e.storage.get('fitfinder.live.v1');assert.equal(live.undoRemoval(),false);assert.equal(e.storage.get('fitfinder.live.v1'),changed);
});
test('live: cuota mantiene recuperación completa en memoria y disco original sin duplicar sesiones',()=>{
 const e=setup(),live=e.create();live.prepare(plan());const before=live.data.exercises;live.removeSet('ex-1',before[0].sets[0].id);const disk=e.storage.get('fitfinder.live.v1');e.block('fitfinder.live.v1');assert.equal(live.undoRemoval(),true);assert.deepEqual(plain(live.data.exercises),plain(before));assert.equal(e.storage.get('fitfinder.live.v1'),disk);assert.ok(live.warning);assert.equal(live.canUndoRemoval,false);
});

test('live: corrige sesión larga pausada sin cambiar series, fecha, inicio ni descanso y permite finalizar',()=>{
 const e=setup(),live=e.create(),training=e.training();live.prepare(plan());live.start();const set=live.data.exercises[0].sets[0];live.updateSet('ex-1',set.id,{reps:8,loadKg:7,notes:'Conservar'});live.completeSet('ex-1',set.id);e.advance(6*3600000);assert.equal(live.finish(training),false);assert.equal(training.data.sessions.length,0);live.pause();const before=live.data;assert.equal(live.correctElapsedSeconds(900),true);const after=live.data;assert.equal(after.elapsedMs,900000);assert.equal(after.revision,before.revision+1);assert.deepEqual(plain(after.exercises),plain(before.exercises));assert.equal(after.date,before.date);assert.equal(after.startedAt,before.startedAt);assert.deepEqual(plain(after.rest),plain(before.rest));assert.equal(live.finish(training),true);assert.equal(training.data.sessions[0].minutes,15);assert.equal(training.data.sessions[0].durationSeconds,900);assert.equal(training.data.sessions[0].items[0].setDetails[0].note,'Conservar');assert.equal(live.correctElapsedSeconds(800),false);
});
test('live: duración rechaza estado en marcha, valores fuera de rango y conflicto; cuota conserva corrección completa en memoria',()=>{
 const e=setup(),live=e.create();live.prepare(plan());assert.equal(live.correctElapsedSeconds(30),false);live.start();assert.equal(live.correctElapsedSeconds(30),false);live.pause();const before=JSON.stringify(live.data);for(const value of [-1,18001,0.5,NaN,Infinity,'60'])assert.equal(live.correctElapsedSeconds(value),false);assert.equal(JSON.stringify(live.data),before);const disk=e.storage.get('fitfinder.live.v1');e.block('fitfinder.live.v1');assert.equal(live.correctElapsedSeconds(18000),true);assert.equal(live.elapsedMs(),18000000);assert.equal(e.storage.get('fitfinder.live.v1'),disk);assert.ok(live.warning);
 const x=setup(),a=x.create();a.prepare(plan());a.start();a.pause();const old=x.create();a.setNotes('Nueva edición');const newer=x.storage.get('fitfinder.live.v1');assert.equal(old.correctElapsedSeconds(30),false);assert.equal(x.storage.get('fitfinder.live.v1'),newer);
});

test('live: sustitución limpia carga, esfuerzo y notas y deshacer recupera todos los valores originales',()=>{
 const e=setup(),live=e.create();live.prepare(plan());const set=live.data.exercises[0].sets[0];live.updateSet('ex-1',set.id,{reps:8,loadKg:20,kind:'warmup',rpe:7,rir:2,notes:'Nota del ejercicio anterior'});live.updateExercise('ex-1',{notes:'Instrucción anterior',restSeconds:90});const before=live.data;assert.equal(live.replaceExercise('ex-1','ex-2'),true);const changed=live.data;assert.equal(changed.exercises[0].exerciseId,'ex-2');assert.equal(changed.exercises[0].notes,'');assert.equal(changed.exercises[0].restSeconds,90);assert.equal(changed.exercises[0].sets.length,2);const next=changed.exercises[0].sets[0];assert.equal(next.reps,8);assert.equal(next.loadKg,0);assert.equal(next.kind,'warmup');assert.equal(next.notes,'');assert.equal(next.rpe,undefined);assert.equal(next.rir,undefined);assert.equal(live.canUndoReplacement,true);assert.equal(live.canUndoRemoval,false);assert.equal(live.undoRemoval(),false);assert.equal(live.canUndoReplacement,true);assert.equal(live.undoReplacement(),true);assert.deepEqual(plain(live.data.exercises),plain(before.exercises));assert.equal(live.data.date,before.date);assert.equal(live.data.elapsedMs,before.elapsedMs);assert.equal(live.canUndoReplacement,false);assert.equal(e.storage.has('fitfinder.training.v1'),false);
});
test('live: recuperación de sustitución caduca con edición, recarga y conflicto; cuota conserva memoria íntegra',()=>{
 const e=setup(),live=e.create();live.prepare(plan());const before=plain(live.data.exercises);live.replaceExercise('ex-1','ex-2');const disk=e.storage.get('fitfinder.live.v1');e.block('fitfinder.live.v1');assert.equal(live.undoReplacement(),true);assert.deepEqual(plain(live.data.exercises),before);assert.equal(e.storage.get('fitfinder.live.v1'),disk);assert.ok(live.warning);
 const x=setup(),a=x.create();a.prepare(plan());a.replaceExercise('ex-1','ex-2');a.setNotes('Conservar');const newer=x.storage.get('fitfinder.live.v1');assert.equal(a.undoReplacement(),false);assert.equal(x.storage.get('fitfinder.live.v1'),newer);a.replaceExercise('ex-2','ex-3');const b=x.create();assert.equal(b.canUndoReplacement,false);b.setNotes('Otra visita');const changed=x.storage.get('fitfinder.live.v1');assert.equal(a.undoReplacement(),false);assert.equal(x.storage.get('fitfinder.live.v1'),changed);
});

test('live: recuperar cancelación sobrevive recarga, conserva series y reloj y guarda una sola vez', () => {
 const e=setup(),live=e.create();live.prepare(plan());live.start();e.advance(12500);live.completeSet('ex-1',live.data.exercises[0].sets[0].id);const original=live.data;live.cancel();e.advance(3600000);const restored=e.create();assert.equal(restored.restoreCancelled(),true);assert.equal(restored.data.status,'paused');assert.equal(restored.data.finishedAt,null);assert.equal(restored.data.startedAt,original.startedAt);assert.equal(restored.data.date,original.date);assert.equal(restored.elapsedMs(),12500);assert.deepEqual(plain(restored.data.exercises),plain(original.exercises));assert.equal(restored.restoreCancelled(),false);assert.equal(e.storage.has('fitfinder.training.v1'),false);const training=e.training();assert.equal(restored.finish(training),true);assert.equal(restored.finish(training),true);assert.equal(training.data.sessions.length,1);assert.equal(training.data.sessions[0].items[0].sets,1);assert.equal(restored.restoreCancelled(),false);
});
test('live: recuperar preparada no inicia; conflictos y cuota mantienen copias recuperables', () => {
 const e=setup(),a=e.create();a.prepare(plan());const before=a.data;a.cancel();assert.equal(a.restoreCancelled(),true);assert.equal(a.data.status,'prepared');assert.equal(a.data.startedAt,null);assert.deepEqual(plain(a.data.exercises),plain(before.exercises));a.cancel();const b=e.create();b.restoreCancelled();const disk=e.storage.get('fitfinder.live.v1');assert.equal(a.restoreCancelled(),false);assert.equal(e.storage.get('fitfinder.live.v1'),disk);
 const x=setup(),c=x.create();c.prepare(plan());c.cancel();const cancelled=x.storage.get('fitfinder.live.v1');x.block('fitfinder.live.v1');assert.equal(c.restoreCancelled(),true);assert.equal(c.data.status,'prepared');assert.ok(c.warning);assert.equal(x.storage.get('fitfinder.live.v1'),cancelled);
});

test('live: reintento conserva cambios solo en memoria y guarda sin alterar series, reloj o historial',()=>{
 const e=setup(),live=e.create();live.prepare(plan());live.start();const set=live.data.exercises[0].sets[0];const stored=e.storage.get('fitfinder.live.v1');e.block('fitfinder.live.v1');live.updateSet('ex-1',set.id,{reps:8,loadKg:12,notes:'Pendiente de guardar'});const draft=plain(live.data);assert.equal(live.hasUnsavedChanges,true);assert.equal(live.retrySave(),false);assert.equal(e.storage.get('fitfinder.live.v1'),stored);assert.equal(live.hasUnsavedChanges,true);e.block(false);assert.equal(live.retrySave(),true);assert.equal(live.hasUnsavedChanges,false);assert.equal(live.warning,'');assert.deepEqual(plain(live.data.exercises),draft.exercises);for(const key of ['date','startedAt','runningSince','elapsedMs','status','id'])assert.equal(live.data[key],draft[key]);assert.equal(e.storage.has('fitfinder.training.v1'),false);const saved=e.storage.get('fitfinder.live.v1');assert.equal(live.retrySave(),false);assert.equal(e.storage.get('fitfinder.live.v1'),saved);assert.deepEqual(plain(e.create().data.exercises),draft.exercises);
});
test('live: reintento obsoleto no sobrescribe otra edición y conserva el borrador exportable',()=>{
 const e=setup(),a=e.create();a.prepare(plan());e.block('fitfinder.live.v1');a.setNotes('Mi borrador');e.block(false);const b=e.create();b.setNotes('Otra edición');const stored=e.storage.get('fitfinder.live.v1');assert.equal(a.retrySave(),false);assert.equal(a.hasUnsavedChanges,true);assert.equal(a.data.notes,'Mi borrador');assert.equal(e.storage.get('fitfinder.live.v1'),stored);assert.match(a.warning,/Otra pestaña/);
});
test('live: preparación, cancelación y cierre pendientes pueden persistir sin volver a archivar',()=>{
 const e=setup(),live=e.create();e.block('fitfinder.live.v1');live.prepare(plan());assert.equal(live.hasUnsavedChanges,true);e.block(false);assert.equal(live.retrySave(),true);e.block('fitfinder.live.v1');live.cancel();assert.equal(live.hasUnsavedChanges,true);e.block(false);assert.equal(live.retrySave(),true);assert.equal(e.create().data.status,'cancelled');live.restoreCancelled();live.start();live.completeSet('ex-1',live.data.exercises[0].sets[0].id);const training=e.training();e.block('fitfinder.live.v1');assert.equal(live.finish(training),true);assert.equal(live.hasUnsavedChanges,true);assert.equal(training.data.sessions.length,1);e.block(false);assert.equal(live.retrySave(),true);assert.equal(e.create().data.status,'completed');assert.equal(training.data.sessions.length,1);assert.equal(live.hasUnsavedChanges,false);
});

test('live: fallar al reintentar no consume deshacer; guardado exitoso lo cierra',()=>{
 const e=setup(),live=e.create();live.prepare(plan());e.block('fitfinder.live.v1');assert.equal(live.removeSet('ex-1',live.data.exercises[0].sets[0].id),true);const values=plain(live.data.exercises);assert.equal(live.canUndoRemoval,true);assert.equal(live.retrySave(),false);assert.equal(live.canUndoRemoval,true);assert.deepEqual(plain(live.data.exercises),values);e.block(false);assert.equal(live.retrySave(),true);assert.equal(live.canUndoRemoval,false);assert.deepEqual(plain(live.data.exercises),values);
});
