import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../src/assistant/exercise-history.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, { exports });
const { exerciseHistory } = exports;
const session = (id, date, name, loadKg, exerciseId = 'ex-01') => ({ id, date, name, minutes: 20, items: [{ exerciseId, sets: 3, reps: 12, loadKg }] });
test('historial por ejercicio ordena fechas sin perder series, repeticiones ni carga cero', () => {
  const sessions = [session('1', '2026-11-01', 'A', 0), session('3', '2026-11-03', 'B', 2.5), session('2', '2026-11-03', 'A', 5), session('4', '2026-11-04', 'Otro', 10, 'ex-02')];
  const before = JSON.stringify(sessions);
  const result = exerciseHistory(sessions, 'ex-01');
  assert.equal(result.map(row => row.sessionId).join(','), '2,3,1');
  assert.equal(result[2].loadKg, 0);
  assert.equal(result[1].loadKg, 2.5);
  assert.equal(result[0].sets, 3);
  assert.equal(result[0].reps, 12);
  result[0].loadKg = 999;
  assert.equal(JSON.stringify(sessions), before);
});
test('historial vacío o ejercicio sin registros no inventa resultados', () => {
  assert.equal(exerciseHistory([], 'ex-01').length, 0);
  assert.equal(exerciseHistory([session('1', '2026-11-01', 'A', 5)], 'missing').length, 0);
});

test('el historial conserva el desglose individual sin compartir referencias', () => {
  const entry = session('detailed', '2026-11-01', 'Live', 20);
  entry.items[0].setDetails = [{ kind: 'work', reps: 8, loadKg: 20, note: 'Real' }];
  entry.items[0].sets = 1;
  const result = exerciseHistory([entry], 'ex-01');
  assert.equal(result[0].setDetails[0].note, 'Real');
  result[0].setDetails[0].loadKg = 999;
  assert.equal(entry.items[0].setDetails[0].loadKg, 20);
});
