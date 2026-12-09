import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const cache = new Map();
function load(url) {
  if (cache.has(url.href)) return cache.get(url.href);
  const exports = {}; cache.set(url.href, exports);
  const code = ts.transpileModule(fs.readFileSync(url, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { exports, require: path => load(new URL(path + '.ts', url)) });
  return exports;
}
const { weeklySchedule } = load(new URL('../src/assistant/training-schedule.ts', import.meta.url));
const group = (id, scheduledDate) => ({ id, name: id, day: 'Miércoles', ...(scheduledDate && { scheduledDate }), items: [{ exerciseId: 'ex-01', sets: 3, reps: 12 }] });
test('la semana respeta fechas concretas, grupos recurrentes y exclusiones', () => {
  const routines = [{ id: 'r', name: 'Plan', items: [], groups: [group('hoy', '2026-12-09'), group('pasado', '2026-12-02'), group('futuro', '2026-12-16'), group('semanal'), { ...group('vacío', '2026-12-09'), items: [] }] }, { id: 't', name: 'Plantilla', isTemplate: true, items: [], groups: [group('plantilla')] }];
  const before = JSON.stringify(routines);
  const week = weeklySchedule(routines, '2026-12-09');
  assert.equal(week.length, 7);
  assert.equal(week[0].date, '2026-12-07');
  assert.equal(week[6].date, '2026-12-13');
  assert.equal(week[2].day, 'Miércoles');
  assert.equal(week[2].groups.map(group => group.name).join(','), 'hoy,semanal');
  assert.equal(week.reduce((total, day) => total + day.groups.length, 0), 2);
  assert.equal(JSON.stringify(routines), before);
  assert.equal(weeklySchedule(routines, '2026-12-16')[2].groups.map(group => group.name).join(','), 'futuro,semanal');
});
test('cambio de año y febrero bisiesto conservan las fechas civiles', () => {
  const year = weeklySchedule([], '2026-12-31');
  assert.equal(year[0].date, '2026-12-28');
  assert.equal(year[6].date, '2027-01-03');
  const leap = weeklySchedule([], '2028-03-01');
  assert.equal(leap[0].date, '2028-02-28');
  assert.equal(leap[1].date, '2028-02-29');
  assert.equal(leap[6].date, '2028-03-05');
  assert.throws(() => weeklySchedule([], '2026-02-29'));
});
