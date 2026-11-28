import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/modules/design-studio/calculations.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { positiveNumber, nonNegativeNumber, validPanels, areaInSquareMetres, parseCutLengths, validCutPlan } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);

test('dimensions and panels reject invalid values', () => {
  for (const value of [0, -1, NaN, Infinity, '', null]) assert.equal(positiveNumber(value), false);
  assert.equal(positiveNumber(12), true);
  assert.equal(nonNegativeNumber(0), true);
  assert.equal(nonNegativeNumber(-1), false);
  assert.equal(validPanels(1), true);
  assert.equal(validPanels(20), true);
  for (const value of [0, 21, 1.5, NaN]) assert.equal(validPanels(value), false);
});

test('area converts millimetres to square metres', () => {
  assert.equal(areaInSquareMetres(2400, 2200), 5.28);
});

test('cut list rejects empty, malformed, zero and negative entries', () => {
  assert.deepEqual(parseCutLengths('2200, 1500, 750.5'), [2200, 1500, 750.5]);
  for (const input of ['', '10,', ',10', '10,,20', '10,no', '0,20', '-2,20', 'Infinity']) assert.equal(parseCutLengths(input), null);
});

test('cut plan follows backend integer limits and kerf constraint', () => {
  assert.equal(validCutPlan(6000, 3, [2200, 1500]), true);
  for (const [stock, kerf, cuts] of [[6000, 3, [6000]], [6000, 0.5, [20]], [6000, 3, [1.5]], [6000, 3, []], [6000, 3, Array(1001).fill(1)]]) assert.equal(validCutPlan(stock, kerf, cuts), false);
});
