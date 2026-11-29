import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/modules/design-studio/designTypes.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { createCanvasFrame, designTemplates, getDesignTemplate } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);

test('each design category has its own drawing label, count label and editable tools', () => {
  assert.equal(designTemplates.length, 9);
  assert.equal(new Set(designTemplates.map(template => template.id)).size, designTemplates.length);
  for (const template of designTemplates) {
    assert.ok(template.label);
    assert.ok(template.panelLabel);
    assert.ok(template.defaultPanels >= 1 && template.defaultPanels <= 20);
    assert.ok(template.tools.length >= 2);
    assert.ok(template.tools.every(tool => ['vertical', 'horizontal', 'opening', 'steps'].includes(tool.kind)));
    assert.equal(getDesignTemplate(template.id), template);
  }
});

test('canvas frame fits its viewport and preserves valid input proportions', () => {
  const frame = createCanvasFrame(2400, 2200);
  assert.ok(frame.x >= 0 && frame.y >= 55);
  assert.ok(frame.x + frame.width <= 800);
  assert.ok(frame.y + frame.height <= 415);
  assert.ok(Math.abs(frame.width / frame.height - 2400 / 2200) < 1e-10);
  assert.deepEqual(createCanvasFrame(0, 0), { x: 120, y: 90, width: 560, height: 320 });
});
