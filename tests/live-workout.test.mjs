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
    } } }); return exports;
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
      assert.equal(target.data.id, other.data.id);
      assert.equal(target.data.status, 'running');
      assert.match(target.warning, /Otra pestaña/);
    }
  }
});
