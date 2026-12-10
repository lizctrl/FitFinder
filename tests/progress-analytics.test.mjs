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
const { buildProgressAnalytics: analyze } = loadModule(new URL('../src/assistant/progress-analytics.ts', import.meta.url));
const catalogue = [{ id: 'squat', name: 'Sentadilla', muscleGroup: 'Piernas' }, { id: 'push', name: 'Flexiones', muscleGroup: 'Pecho' }];
const item = (exerciseId = 'squat', sets = 3, reps = 10, loadKg = 20) => ({ exerciseId, sets, reps, loadKg });
const session = (id, date, items = [item()], minutes = 20) => ({ id, date, name: `Sesión ${id}`, minutes, items });
const plain = value => JSON.parse(JSON.stringify(value));

test('períodos de 7/30/90 días son inclusivos y las comparaciones no se solapan', () => {
  const sessions = [session('outside', '2026-11-25'), session('prior-first', '2026-11-26'), session('prior-last', '2026-12-02'), session('first', '2026-12-03'), session('today', '2026-12-09')];
  const report = analyze(sessions, catalogue, '7', '2026-12-09');
  assert.deepEqual(plain(report.range), { start: '2026-12-03', end: '2026-12-09', days: 7 });
  assert.equal(report.summary.sessions, 2);
  assert.equal(report.previous.start, '2026-11-26');
  assert.equal(report.previous.end, '2026-12-02');
  assert.equal(report.previous.summary.sessions, 2);
  assert.equal(report.comparison.sessions.delta, 0);
  assert.equal(report.comparison.sessions.percent, 0);
  assert.equal(report.heatmap.length, 7);
  assert.equal(report.heatmap.filter(day => day.sessions === 0).length, 5);
  for (const days of ['30', '90']) {
    const result = analyze(sessions, catalogue, days, '2026-12-09');
    assert.equal(result.range.days, Number(days));
    assert.equal(result.heatmap.length, Number(days));
    assert.equal(result.previous.days, Number(days));
  }
});

test('series, repeticiones, carga introducida y grupos musculares no duplican datos', () => {
  const report = analyze([session('a', '2026-12-09', [item('squat', 4, 10, 12.25), item('push', 2, 15, 0)], 30), session('b', '2026-12-09', [item('squat', 1, 8, 5.5)], 10)], catalogue, '7', '2026-12-09');
  assert.equal(report.summary.sessions, 2);
  assert.equal(report.summary.activeDays, 1);
  assert.equal(report.summary.minutes, 40);
  assert.equal(report.summary.sets, 7);
  assert.equal(report.summary.reps, 78);
  assert.equal(report.summary.volumeKg, 534);
  assert.equal(report.summary.loadedSets, 5);
  assert.equal(report.summary.zeroLoadSets, 2);
  assert.equal(report.muscles.find(group => group.group === 'Piernas').sets, 5);
  assert.equal(report.muscles.find(group => group.group === 'Pecho').sets, 2);
  assert.equal(report.muscles.reduce((sum, group) => sum + group.sets, 0), 7);
  assert.equal(report.exercises.find(exercise => exercise.id === 'push').personalRecordCount, 0);
  assert.equal(report.exercises[0].records, 2);
  assert.equal(report.monthly[0].sessions, 2);
  assert.equal(report.weekly[0].date, '2026-12-07');
  assert.equal(report.weekly[0].volumeKg, 534);
  assert.equal(report.comparison.volumeKg.percent, null);
});

test('récords tienen contexto anterior, consolidan el máximo diario y no cuentan empates', () => {
  const sessions = [session('past', '2026-11-20', [item('squat', 3, 5, 75)]), session('low', '2026-12-03', [item('squat', 4, 10, 60)]), session('same-a', '2026-12-08', [item('squat', 3, 6, 80)]), session('same-b', '2026-12-08', [item('squat', 2, 4, 82)]), session('tie', '2026-12-09', [item('squat', 3, 5, 82)])];
  const report = analyze(sessions, catalogue, '7', '2026-12-09');
  const squat = report.exercises[0];
  assert.equal(squat.personalRecordBaselineKg, 75);
  assert.equal(squat.personalRecordCount, 1);
  assert.deepEqual(plain(squat.personalRecords[0]), { date: '2026-12-08', loadKg: 82, sets: 2, reps: 4 });
  assert.equal(squat.loadSeries.length, 3);
  assert.equal(squat.loadSeries[1].records, 2);
  assert.equal(squat.loadSeries[1].maxLoadKg, 82);
  assert.equal(report.personalRecords[0].exerciseId, 'squat');
  assert.equal(report.personalRecords[0].exerciseName, 'Sentadilla');
  const lower = analyze([sessions[0], sessions[1]], catalogue, '7', '2026-12-09');
  assert.equal(lower.personalRecords.length, 0);
});

test('corregir y deshacer recalculan volumen, distribución y récords sin mutar las sesiones', () => {
  const sessions = [session('a', '2026-12-07', [item('squat', 3, 10, 10)]), session('b', '2026-12-08', [item('squat', 3, 10, 20)])];
  const original = JSON.stringify(sessions);
  const before = analyze(sessions, catalogue, '7', '2026-12-09');
  const previous = { ...sessions[1].items[0] };
  sessions[1].items[0] = item('squat', 4, 8, 5);
  const corrected = analyze(sessions, catalogue, '7', '2026-12-09');
  assert.equal(corrected.summary.volumeKg, 460);
  assert.equal(corrected.summary.sets, 7);
  assert.equal(corrected.personalRecords.length, 1);
  assert.equal(corrected.exercises[0].maxLoadKg, 10);
  sessions[1].items[0] = previous;
  const undone = analyze(sessions, catalogue, '7', '2026-12-09');
  assert.deepEqual(plain(undone), plain(before));
  assert.equal(JSON.stringify(sessions), original);
  undone.exercises[0].loadSeries[0].maxLoadKg = 999;
  assert.equal(JSON.stringify(sessions), original);
});

test('datos vacíos e incompletos no inventan entrenamientos ni porcentajes de crecimiento', () => {
  const empty = analyze([], catalogue, '30', '2026-12-09');
  assert.equal(empty.summary.sessions, 0);
  assert.equal(empty.summary.volumeKg, 0);
  assert.equal(empty.comparison.sessions.percent, null);
  assert.equal(empty.personalRecords.length, 0);
  assert.equal(empty.exercises.length, 0);
  assert.equal(empty.streak.currentDays, 0);
  const valid = session('good', '2026-12-09');
  const partial = session('partial', '2026-12-08', [item(), item('unknown'), item('push', 0), item()]);
  const report = analyze([null, {}, session('impossible', '2026-02-30'), session('future', '2026-12-10'), valid, valid, partial, session('empty', '2026-12-07', [])], catalogue, '7', '2026-12-09');
  assert.equal(report.summary.sessions, 2);
  assert.equal(report.quality.excludedSessions, 6);
  assert.equal(report.quality.excludedItems, 3);
  assert.equal(report.quality.unknownExerciseItems, 1);
  assert.equal(report.quality.duplicateSessionIds, 1);
  assert.equal(report.quality.futureSessions, 1);
  assert.equal(report.summary.sets, 6);
  assert.throws(() => analyze([], catalogue, '7', '2026-02-29'));
  assert.throws(() => analyze([], catalogue, 'other', '2026-12-09'));
});

test('año bisiesto, cambio de año y rachas usan fechas civiles distintas de sesiones múltiples', () => {
  const sessions = [session('a', '2028-02-28'), session('b', '2028-02-29'), session('c', '2028-02-29'), session('d', '2028-03-01')];
  const report = analyze(sessions, catalogue, '7', '2028-03-02');
  assert.equal(report.streak.currentDays, 3);
  assert.equal(report.streak.longestDays, 3);
  assert.equal(report.streak.lastActiveDate, '2028-03-01');
  assert.equal(report.activity[1].sessions, 2);
  assert.equal(report.weekly[0].date, '2028-02-28');
  assert.equal(report.monthly.length, 2);
  const gap = analyze(sessions, catalogue, '7', '2028-03-03');
  assert.equal(gap.streak.currentDays, 0);
  const year = analyze([session('year', '2027-01-01')], catalogue, '7', '2027-01-02');
  assert.equal(year.weekly[0].date, '2026-12-28');
});

test('todo el historial conserva agregados y limita solo el calendario a 365 días', () => {
  const report = analyze([session('old', '2001-01-01'), session('today', '2026-12-09')], catalogue, 'all', '2026-12-09');
  assert.equal(report.summary.sessions, 2);
  assert.equal(report.range.start, '2001-01-01');
  assert.equal(report.activity.length, 2);
  assert.equal(report.weekly.length, 2);
  assert.equal(report.monthly.length, 2);
  assert.equal(report.previous, null);
  assert.equal(report.comparison, null);
  assert.equal(report.heatmap.length, 365);
  assert.equal(report.heatmapRange.start, '2025-12-10');
  assert.equal(report.heatmapRange.truncated, true);
  assert.equal(report.heatmap.reduce((sum, day) => sum + day.sessions, 0), 1);
});

test('fechas mínimas válidas y cargas muy pequeñas no producen fechas ficticias ni ceros inventados', () => {
  const minimum = analyze([session('start', '0001-01-01')], catalogue, '7', '0001-01-01');
  assert.equal(minimum.range.start, '0001-01-01');
  assert.equal(minimum.range.days, 1);
  assert.equal(minimum.previous, null);
  assert.equal(minimum.heatmap[0].date, '0001-01-01');
  const tiny = analyze([session('tiny', '2026-12-09', [item('squat', 1, 1, 0.0000000001)])], catalogue, '7', '2026-12-09');
  assert.equal(tiny.summary.volumeKg, 0.0000000001);
});

test('las zonas horarias y DST no cambian filtros, semanas ni días de calendario', () => {
  const script = `
    import fs from 'node:fs'; import vm from 'node:vm'; import ts from 'typescript';
    const cache=new Map(); function load(url){if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:path=>load(new URL(path+'.ts',url))});return exports;}
    const {buildProgressAnalytics}=load(new URL('./src/assistant/progress-analytics.ts',import.meta.url));
    console.log(JSON.stringify(buildProgressAnalytics([{id:'a',date:'2026-03-08',name:'A',minutes:20,items:[{exerciseId:'s',sets:3,reps:10,loadKg:5}]}],[{id:'s',name:'S',muscleGroup:'Piernas'}],'7','2026-03-10')));
  `;
  const results = ['UTC', 'America/Los_Angeles', 'America/Costa_Rica', 'Pacific/Apia'].map(TZ => {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], { cwd: new URL('..', import.meta.url), env: { ...process.env, TZ }, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  });
  assert.ok(results.every(value => value === results[0]));
});

test('series variables suman repeticiones y volumen reales; calentamiento no produce récords', () => {
  const detailed = item('squat', 3, 10, 200);
  detailed.setDetails = [{ kind: 'warmup', reps: 10, loadKg: 200 }, { kind: 'work', reps: 8, loadKg: 40 }, { kind: 'work', reps: 6, loadKg: 50 }];
  const entry = session('live', '2026-12-09', [detailed]);
  const report = analyze([entry], catalogue, '7', '2026-12-09');
  assert.equal(report.summary.sets, 3);
  assert.equal(report.summary.reps, 24);
  assert.equal(report.summary.volumeKg, 2620);
  assert.equal(report.summary.loadedSets, 3);
  assert.equal(report.exercises[0].volumeKg, 2620);
  assert.equal(report.exercises[0].maxLoadKg, 50);
  assert.deepEqual(plain(report.personalRecords[0]), { date: '2026-12-09', loadKg: 50, reps: 6, sets: 1, exerciseId: 'squat', exerciseName: 'Sentadilla' });
  detailed.setDetails[2].loadKg = 999;
  assert.equal(report.exercises[0].maxLoadKg, 50);
});

test('desglose corrupto se excluye sin inventar valores agregados', () => {
  const detailed = item('squat', 1, 10, 200); detailed.setDetails = [{ kind: 'work', reps: 10, loadKg: -1 }];
  const report = analyze([session('bad', '2026-12-09', [detailed])], catalogue, 'all', '2026-12-09');
  assert.equal(report.summary.sessions, 0); assert.equal(report.quality.excludedItems, 1);
});

test('solo calentamientos aportan actividad sin inventar puntos de carga efectiva cero', () => {
  const warm = item('squat', 1, 10, 20); warm.setDetails = [{kind:'warmup',reps:10,loadKg:20}];
  const report = analyze([session('warm-only','2026-12-09',[warm])],catalogue,'all','2026-12-09');
  assert.equal(report.summary.volumeKg,200);assert.equal(report.summary.sets,1);
  assert.equal(report.exercises[0].maxLoadKg,null);assert.equal(report.exercises[0].loadSeries.length,0);assert.equal(report.personalRecords.length,0);
});
