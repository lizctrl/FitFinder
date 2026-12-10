import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';

function loadModule(url, cache = new Map()) {
  if (cache.has(url.href)) return cache.get(url.href);
  const exports = {}; cache.set(url.href, exports);
  const code = ts.transpileModule(fs.readFileSync(url, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { exports, require: path => loadModule(new URL(`${path}.ts`, url), cache) });
  return exports;
}
const { buildBodyAnalytics: analyze } = loadModule(new URL('../src/assistant/body-analytics.ts', import.meta.url));
const { buildProgressAnalytics: progress } = loadModule(new URL('../src/assistant/progress-analytics.ts', import.meta.url));
const catalogue = [
  { id: 'squat', name: 'Sentadilla', muscleGroup: 'Piernas', primaryMuscles: ['Cuádriceps', 'Glúteos'] },
  { id: 'lunge', name: 'Zancada', muscleGroup: 'Piernas', primaryMuscles: ['Cuádriceps', 'Glúteos'] },
  { id: 'push', name: 'Flexiones', muscleGroup: 'Pecho', primaryMuscles: ['Pectorales', 'Tríceps'] },
];
const item = (exerciseId = 'squat', sets = 3, reps = 10, loadKg = 20) => ({ exerciseId, sets, reps, loadKg });
const session = (id, date, items = [item()], minutes = 20) => ({ id, date, name: `Sesión ${id}`, minutes, items });
const plain = value => JSON.parse(JSON.stringify(value));
const region = (report, group) => report.regions.find(region => region.group === group);

test('series se atribuyen una vez al grupo del catálogo, sin inventar secundarios', () => {
  const input = [session('a', '2026-12-09', [item('squat', 4, 10, 12.25), item('lunge', 2, 8, 5.5), item('push', 2, 15, 0)], 30), session('b', '2026-12-09', [item('squat', 1, 8, 5.5)], 10)];
  const report = analyze(input, catalogue, { period: '7' }, '2026-12-09');
  const legs = region(report, 'Piernas');
  assert.equal(report.summary.sessions, 2);
  assert.equal(legs.sessions, 2); // not three exercise occurrences
  assert.equal(legs.activeDays, 1);
  assert.equal(legs.sets, 7);
  assert.equal(legs.reps, 64);
  assert.equal(legs.volumeKg, 622);
  assert.equal(legs.share, 7 / 9);
  assert.equal(legs.lastActiveDate, '2026-12-09');
  assert.equal(legs.exercises[0].id, 'squat');
  assert.equal(legs.exercises[0].records, 2);
  assert.equal(region(report, 'Pecho').zeroLoadSets, 2);
  assert.equal(region(report, 'Glúteos').sets, 0);
  assert.equal(region(report, 'Brazos').sets, 0);
  assert.equal(report.regions.reduce((total, group) => total + group.sets, 0), report.summary.sets);
  assert.deepEqual(plain(report.summary), plain(progress(input, catalogue, '7', '2026-12-09').summary));
});

test('filtros 7/30/90/todo y rango personalizado son inclusivos y coherentes con Progress', () => {
  const input = [session('old', '2025-12-31'), session('before', '2026-12-02'), session('first', '2026-12-03'), session('last', '2026-12-09')];
  for (const period of ['7', '30', '90', 'all']) {
    const report = analyze(input, catalogue, { period }, '2026-12-09');
    const expected = progress(input, catalogue, period, '2026-12-09');
    assert.deepEqual(plain(report.range), plain(expected.range));
    assert.deepEqual(plain(report.summary), plain(expected.summary));
  }
  const custom = analyze(input, catalogue, { period: 'custom', start: '2026-12-02', end: '2026-12-03' }, '2026-12-09');
  assert.deepEqual(plain(custom.range), { start: '2026-12-02', end: '2026-12-03', days: 2 });
  assert.equal(custom.summary.sessions, 2);
  assert.equal(region(custom, 'Piernas').lastActiveDate, '2026-12-03');
  assert.equal(custom.exercises[0].records, 2);
});

test('validación canónica conserva datos parciales y deduplica IDs antes de separar regiones', () => {
  const input = [null, session('duplicate', '2026-12-05', [item('push')]), session('duplicate', '2026-12-06'), session('partial', '2026-12-08', [item(), item('unknown'), item('push', 0), item()]), session('future', '2026-12-10'), session('empty', '2026-12-09', [])];
  const report = analyze(input, catalogue, { period: '7' }, '2026-12-09');
  assert.equal(report.summary.sessions, 2);
  assert.equal(region(report, 'Piernas').sessions, 1);
  assert.equal(region(report, 'Pecho').sessions, 1);
  assert.equal(region(report, 'Piernas').sets, 3);
  assert.equal(report.quality.duplicateSessionIds, 1);
  assert.equal(report.quality.futureSessions, 1);
  assert.equal(report.quality.unknownExerciseItems, 1);
  assert.equal(report.quality.excludedItems, 3);
  assert.deepEqual(plain(report.quality), plain(progress(input, catalogue, '7', '2026-12-09').quality));
  // The later duplicate must not resurrect when the first falls outside custom range.
  const custom = analyze(input, catalogue, { period: 'custom', start: '2026-12-06', end: '2026-12-06' }, '2026-12-09');
  assert.equal(custom.summary.sessions, 0);
  assert.equal(region(custom, 'Piernas').sessions, 0);
});

test('corrección y deshacer recalculan región, ranking y porcentajes sin mutar las sesiones', () => {
  const sessions = [session('a', '2026-12-07', [item('squat'), item('push', 2, 10, 0)]), session('b', '2026-12-08')];
  const original = JSON.stringify(sessions);
  const before = analyze(sessions, catalogue, { period: '7' }, '2026-12-09');
  const previous = { ...sessions[1].items[0] };
  sessions[1].items[0] = item('squat', 4, 8, 5);
  const corrected = analyze(sessions, catalogue, { period: '7' }, '2026-12-09');
  assert.equal(region(corrected, 'Piernas').sets, 7);
  assert.equal(region(corrected, 'Piernas').volumeKg, 760);
  assert.equal(region(corrected, 'Piernas').share, 7 / 9);
  sessions[1].items[0] = previous;
  const undone = analyze(sessions, catalogue, { period: '7' }, '2026-12-09');
  assert.deepEqual(plain(undone), plain(before));
  undone.regions[0].exercises[0].sets = 999;
  assert.equal(JSON.stringify(sessions), original);
});

test('vacío e intervalos inválidos devuelven ceros honestos y un rango seguro', () => {
  const empty = analyze([], catalogue, { period: 'all' }, '2026-12-09');
  assert.equal(empty.summary.sessions, 0);
  assert.equal(empty.regions.length, 7);
  assert.ok(empty.regions.every(region => region.share === 0 && region.lastActiveDate === null));
  assert.equal(empty.error, undefined);
  for (const selection of [
    { period: 'custom', start: '2026-02-30', end: '2026-12-09' },
    { period: 'custom', start: '2026-12-09', end: '2026-12-08' },
    { period: 'custom', start: '2026-12-01', end: '2026-12-10' },
    { period: 'custom' }, { period: 'other' },
  ]) {
    const report = analyze([session('a', '2026-12-08')], catalogue, selection, '2026-12-09');
    assert.ok(report.error);
    assert.equal(report.summary.sessions, 0);
    assert.deepEqual(plain(report.range), { start: '2026-12-09', end: '2026-12-09', days: 1 });
  }
  const custom = analyze([], catalogue, { period: 'custom', start: '2026-01-01', end: '2026-01-31' }, '2026-12-09');
  assert.equal(custom.range.days, 31);
  assert.equal(custom.error, undefined);
  const badReference = analyze([], catalogue, { period: '7' }, 'bad');
  assert.ok(badReference.error);
  assert.equal(badReference.range.start, '1970-01-01');
});

test('fecha mínima, año bisiesto y cambio de año no desplazan el intervalo', () => {
  const minimum = analyze([session('minimum', '0001-01-01')], catalogue, { period: 'custom', start: '0001-01-01', end: '0001-01-01' }, '0001-01-01');
  assert.equal(minimum.range.days, 1);
  assert.equal(minimum.summary.sessions, 1);
  const leap = analyze([session('leap', '2024-02-29')], catalogue, { period: 'custom', start: '2024-02-28', end: '2024-03-01' }, '2026-12-09');
  assert.equal(leap.range.days, 3);
  assert.equal(leap.summary.sessions, 1);
  const year = analyze([session('old', '2025-12-31'), session('new', '2026-01-01')], catalogue, { period: 'custom', start: '2025-12-31', end: '2026-01-01' }, '2026-12-09');
  assert.equal(year.range.days, 2);
  assert.equal(year.summary.sessions, 2);
});

test('las zonas horarias y DST no cambian actividad ni rangos personalizados', () => {
  const script = `
    import fs from 'node:fs'; import vm from 'node:vm'; import ts from 'typescript';
    const cache=new Map(); function load(url){if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:path=>load(new URL(path+'.ts',url))});return exports;}
    const {buildBodyAnalytics}=load(new URL('./src/assistant/body-analytics.ts',import.meta.url));
    console.log(JSON.stringify(buildBodyAnalytics([{id:'a',date:'2026-03-08',name:'A',minutes:20,items:[{exerciseId:'s',sets:3,reps:10,loadKg:5}]}],[{id:'s',name:'S',muscleGroup:'Piernas'}],{period:'custom',start:'2026-03-07',end:'2026-03-10'},'2026-03-10')));
  `;
  const results = ['UTC', 'America/Los_Angeles', 'America/Costa_Rica', 'Pacific/Apia'].map(TZ => {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], { cwd: new URL('..', import.meta.url), env: { ...process.env, TZ }, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr); return result.stdout;
  });
  assert.ok(results.every(value => value === results[0]));
});

test('el atlas cubre todos los grupos del catálogo sin duplicar botones por orientación', () => {
  const { muscleViews, bodyOutline, bodyDetails } = loadModule(new URL('../src/data/muscle-map.ts', import.meta.url));
  const { exercises } = loadModule(new URL('../src/data/exercises.ts', import.meta.url));
  const covered = new Set(Object.values(muscleViews).flat().map(region => region.group));
  assert.equal(covered.size, 7);
  for (const exercise of exercises) assert.ok(covered.has(exercise.muscleGroup));
  for (const [view, regions] of Object.entries(muscleViews)) {
    assert.equal(new Set(regions.map(region => region.group)).size, regions.length);
    assert.ok(bodyDetails[view].length > 0);
    for (const region of regions) assert.ok(region.path && !/NaN|undefined|https?:/.test(region.path));
  }
  assert.ok(bodyOutline.length > 0);
  assert.ok(muscleViews.front.some(region => region.group === 'Pecho'));
  assert.ok(muscleViews.back.some(region => region.group === 'Glúteos'));
});
