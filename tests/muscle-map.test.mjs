import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const exports = {};
const code = ts.transpileModule(fs.readFileSync(new URL('../src/data/muscle-map.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
vm.runInNewContext(code, { exports });
const { muscleViews } = exports;
test('mapa frontal y posterior cubren los siete grupos con regiones únicas por vista', () => {
  const all = new Set();
  for (const view of ['front', 'back']) {
    const regions = muscleViews[view];
    assert.equal(new Set(regions.map(region => region.group)).size, regions.length);
    for (const region of regions) {
      all.add(region.group);
      assert.ok(region.path.startsWith('M'));
      assert.equal(region.path.includes('NaN'), false);
    }
  }
  assert.deepEqual([...all].sort(), ['Brazos', 'Core', 'Espalda', 'Glúteos', 'Hombros', 'Pecho', 'Piernas'].sort());
  assert.ok(muscleViews.front.some(region => region.group === 'Pecho'));
  assert.ok(muscleViews.back.some(region => region.group === 'Espalda'));
  assert.ok(muscleViews.back.some(region => region.group === 'Glúteos'));
});
