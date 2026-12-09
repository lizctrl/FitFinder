import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(file) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, { exports });
  return exports;
}
const { exercises } = load('../src/data/exercises.ts');
const { illustrationSrcSet } = load('../src/components/responsive-illustration.ts');

test('las variantes de todo el catálogo existen, son WebP con dimensiones proporcionales y pesan menos que los originales', () => {
  for (const exercise of exercises) {
    const original = fs.readFileSync(new URL('../public' + exercise.image, import.meta.url));
    const originalWidth = original.readUInt32BE(16), originalHeight = original.readUInt32BE(20);
    const candidates = illustrationSrcSet(exercise.image).split(', ');
    assert.equal(candidates.length, 4);
    for (const candidate of candidates) {
      const [path, descriptor] = candidate.split(' ');
      const webp = fs.readFileSync(new URL('../public' + path, import.meta.url));
      assert.equal(webp.toString('ascii', 0, 4), 'RIFF');
      assert.equal(webp.toString('ascii', 8, 16), 'WEBPVP8 ');
      const width = webp.readUInt16LE(26) & 0x3fff;
      const height = webp.readUInt16LE(28) & 0x3fff;
      assert.equal(width, Number(descriptor.slice(0, -1)));
      assert.ok(Math.abs(height - width * originalHeight / originalWidth) <= 1);
      assert.ok(webp.length < original.length);
    }
    assert.ok(exercise.image.endsWith('.png'), 'El catálogo mantiene el original para PDF y fallback');
  }
});

test('los recursos ajenos a la colección conservan el fallback sin inventar variantes', () => {
  for (const source of ['/images/custom.svg', '/images/custom.png', 'https://example.org/a.png']) {
    assert.equal(illustrationSrcSet(source), '');
  }
});
