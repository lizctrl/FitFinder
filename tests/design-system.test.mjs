import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const stylesheet = fs.readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
function color(token) {
  const match = stylesheet.match(new RegExp(token + ':\\s*(#[a-f0-9]{6})', 'i'));
  assert.ok(match, 'Token de color inexistente: ' + token);
  return match[1];
}
function luminance(hex) {
  const channels = [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}
function contrast(first, second) {
  const values = [luminance(color(first)), luminance(color(second))].sort((a, b) => a - b);
  return (values[1] + 0.05) / (values[0] + 0.05);
}

test('pares de texto del sistema de diseño cumplen contraste AA', () => {
  for (const [foreground, background] of [
    ['--color-text', '--color-surface'],
    ['--color-secondary', '--color-surface'],
    ['--color-secondary', '--color-bg'],
    ['--color-bg', '--color-accent'],
    ['--color-accent', '--color-accent-soft'],
    ['--color-warning', '--color-warning-bg'],
  ]) assert.ok(contrast(foreground, background) >= 4.5, foreground + ' / ' + background);
});
test('bordes interactivos y foco se distinguen del fondo', () => {
  assert.ok(contrast('--color-control-line', '--color-field') >= 3);
  assert.ok(contrast('--color-control-line', '--color-surface') >= 3);
  assert.ok(contrast('--color-accent', '--color-bg') >= 3);
});
