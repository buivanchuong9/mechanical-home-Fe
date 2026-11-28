import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../src/modules/measurements/validation.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { validateMeasurement } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);
test('allows missing values and positive measurements in existing string format', () => {
  assert.equal(validateMeasurement({}), null);
  assert.equal(validateMeasurement({ width: '1200', height: 2300, length: '', quantity: '2' }), null);
});
test('rejects invalid dimensions and non-integer quantities', () => {
  for (const value of ['0', '-1', 'abc', 'Infinity']) assert.ok(validateMeasurement({ width: value }));
  for (const value of ['0', '-1', '1.5', 'NaN']) assert.ok(validateMeasurement({ quantity: value }));
});
