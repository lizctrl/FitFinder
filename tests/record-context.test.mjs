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
const { recordContext } = load(new URL('../src/assistant/record-context.ts', import.meta.url));
const session = (date, loadKg = 20, id = date) => ({ id, date, name: 'Piernas', minutes: 30, items: [{ exerciseId: 'ex-01', sets: 3, reps: 8, loadKg }] });
const context = (sessions, before = '2026-12-09') => recordContext(sessions, 'ex-01', before, ['ex-01', 'ex-02']);
test('selecciona tres sesiones anteriores, ordena sin mutar y excluye el mismo día', () => {
  const sessions = [session('2026-12-01'), session('2026-12-09'), session('2026-12-06'), session('2026-12-04'), session('2026-12-08')];
  const snapshot = JSON.stringify(sessions);
  assert.equal(context(sessions).map(row => row.date).join(','), '2026-12-08,2026-12-06,2026-12-04');
  assert.equal(JSON.stringify(sessions), snapshot);
  assert.equal(context(sessions, '2026-12-01').length, 0);
});
test('resuelve empates por orden de registro, conserva cero y fracciones y refleja correcciones', () => {
  const sessions = [session('2026-12-08', 20, 'a'), session('2026-12-08', 0, 'b')];
  assert.equal(context(sessions)[0].sessionId, 'b');
  assert.equal(context(sessions)[0].loadKg, 0);
  sessions[1].items[0].loadKg = 20.25;
  const result = context(sessions);
  assert.equal(result[0].loadKg, 20.25);
  result[0].loadKg = 999;
  assert.equal(sessions[1].items[0].loadKg, 20.25);
});
test('tolera historial vacío, fechas inválidas, sesiones corruptas y ejercicios ausentes', () => {
  assert.equal(context([]).length, 0);
  assert.equal(context([session('2026-12-08')], '2026-02-30').length, 0);
  assert.equal(context([null, session('2026-02-30'), session('2026-12-08', NaN), { ...session('2026-12-07'), items: [{ exerciseId: 'ex-02', sets: 2, reps: 10, loadKg: 5 }] }]).length, 0);
});
test('fechas civiles respetan febrero bisiesto y cambio de año', () => {
  assert.equal(context([session('2024-02-29')], '2024-03-01')[0].date, '2024-02-29');
  assert.equal(context([session('2025-12-31')], '2026-01-01')[0].date, '2025-12-31');
});

test('filtra compatibilidad antes de limitar tres referencias y conserva el orden de fechas civiles',()=>{
 const sessions=[session('2026-12-08',80),session('2026-12-07',70),session('2026-12-06',60),session('2026-12-05',15),session('2026-12-04',10)];const before=JSON.stringify(sessions);
 const refs=recordContext(sessions,'ex-01','2026-12-09',['ex-01'],r=>r.loadKg<20);assert.equal(refs.map(r=>r.date).join(','),'2026-12-05,2026-12-04');assert.equal(JSON.stringify(sessions),before);
});
