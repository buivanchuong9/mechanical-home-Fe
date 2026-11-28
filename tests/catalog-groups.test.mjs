import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../src/modules/catalog/groups.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { matchesCatalogGroup, normalizeCatalogText } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);
test('matches common Vietnamese labels with or without accents', () => {
  assert.equal(matchesCatalogGroup('CỬA KÍNH THỦY LỰC', 'cua-thuy-luc'), true);
  assert.equal(matchesCatalogGroup('Tam op van go', 'van-go'), true);
  assert.equal(normalizeCatalogText('Cửa Đẹp'), 'cua dep');
});
test('matches complete words instead of unrelated prefixes', () => {
  assert.equal(matchesCatalogGroup('Khung cửa màu trắng', 'tran-trang-tri'), false);
  assert.equal(matchesCatalogGroup('Tấm ốp trần', 'tran-trang-tri'), true);
  assert.equal(matchesCatalogGroup('Khóa cửa', 'cua-thuy-luc'), false);
});
