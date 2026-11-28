import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../src/modules/design-studio/doorGeometry.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { createDoorGeometry, validateDoorParameters } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
const parameters = { width: 2400, height: 2000, panels: 4, color: '#333333' };
test('door geometry shares dimensions and evenly spaced divisions', () => {
  const geometry = createDoorGeometry(parameters);
  assert.equal(geometry.width, 2);
  assert.ok(Math.abs(geometry.height - 2 * 2000 / 2400) < 1e-10);
  assert.equal(geometry.segments.length, 7);
  assert.deepEqual(geometry.segments.slice(4).map(line => line.start.x), [0.5, 1, 1.5]);
  assert.ok(geometry.segments.slice(4).every(line => line.start.y === 0 && line.end.y === geometry.height));
  assert.equal(geometry.widthMm, 2400);
});
test('one panel has only an outline and tall proportions are retained', () => {
  const geometry = createDoorGeometry({ ...parameters, width: 1000, height: 2000, panels: 1 });
  assert.equal(geometry.width, 1); assert.equal(geometry.height, 2); assert.equal(geometry.segments.length, 4);
});
test('rejects invalid inputs without producing geometry', () => {
  for (const invalid of [{ width: 0 }, { width: Infinity }, { height: 1_000_001 }, { panels: 0 }, { panels: 1.5 }, { panels: 21 }, { color: 'red' }]) {
    const input = { ...parameters, ...invalid };
    assert.ok(validateDoorParameters(input)); assert.equal(createDoorGeometry(input), null);
  }
});
