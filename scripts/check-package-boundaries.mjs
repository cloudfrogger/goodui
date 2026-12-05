import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';

const libraryRoot = resolve('angular/projects/goodui/src');
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
}
for (const file of files('homepage/src').filter(f => /\.(ts|css)$/.test(f) && !f.endsWith('.generated.ts'))) {
  const source = readFileSync(file, 'utf8');
  assert(!/(?:vendor\/goodui|angular\/(?:projects|dist)\/goodui|goodui\/src\/)/.test(source), `Homepage must use the package API: ${file}`);
}
for (const file of files(libraryRoot).filter(f => f.endsWith('.ts'))) {
  const ast = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const specifier = node.moduleSpecifier.text;
      if (specifier.startsWith('.')) assert(resolve(dirname(file), specifier).startsWith(libraryRoot + '/'), `Library import escapes its source: ${file}: ${specifier}`);
      assert(!specifier.includes('homepage'), `Library cannot import demo code: ${file}`);
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
}
const config = JSON.parse(readFileSync('homepage/tsconfig.json', 'utf8'));
assert(!config.compilerOptions?.paths?.['@cloudfrogger/goodui'], 'Homepage must resolve the compiled package, not a TypeScript alias.');
assert.equal(JSON.parse(readFileSync('homepage/package.json', 'utf8')).dependencies['@cloudfrogger/goodui'], 'file:../angular/dist/goodui');
console.log('Verified library/demo separation and package imports without source aliases.');
