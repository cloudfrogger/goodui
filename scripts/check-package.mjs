import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, cpSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const source = resolve('angular/dist/goodui');
const temporary = mkdtempSync(join(tmpdir(), 'goodui-package-consumer-'));
const keep = process.argv.includes('--keep');
const run = (args, cwd = temporary) => execFileSync('npm', args, { cwd, stdio: 'inherit' });
try {
  const packed = JSON.parse(execFileSync('npm', ['pack', source, '--json', '--pack-destination', temporary], { encoding: 'utf8' }))[0];
  const packageFiles = packed.files.map(f => f.path);
  assert(packageFiles.includes('schemas/qreport-v1.schema.json'));
  assert(packageFiles.includes('styles.css') && packageFiles.includes('tokens.css') && packageFiles.includes('LICENSE-GoodUI'));
  assert(packageFiles.some(f => f.endsWith('.d.ts')));
  assert(!packageFiles.some(f => /(?:^|\/)(?:homepage|src|tests|node_modules)\//.test(f)), 'Distribution contains app or test source.');
  const manifest = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8'));
  assert.equal(manifest.exports['./styles.css'], './styles.css');
  assert.equal(manifest.exports['./tokens.css'], './tokens.css');
  assert.equal(manifest.exports['./schemas/qreport-v1.schema.json'], './schemas/qreport-v1.schema.json');
  const root = JSON.parse(readFileSync('package.json', 'utf8'));
  const installedVersion = name => JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8')).version;
  const dependencies = Object.fromEntries(['@angular/common', '@angular/compiler', '@angular/core', '@angular/forms', '@angular/platform-browser', '@angular/router', 'rxjs', 'tslib'].map(name => [name, installedVersion(name)]));
  const devDependencies = Object.fromEntries(['@angular/build', '@angular/cli', '@angular/compiler-cli', 'typescript'].map(name => [name, installedVersion(name)]));
  assert(!root.dependencies['@cloudfrogger/goodui'], 'Workspace tooling must not masquerade as the consumer.');
  writeFileSync(join(temporary, 'package.json'), JSON.stringify({ name: 'goodui-independent-consumer', private: true, dependencies: { ...dependencies, '@cloudfrogger/goodui': `file:./${packed.filename}` }, devDependencies }, null, 2));
  cpSync('tests/package-consumer', join(temporary, 'src'), { recursive: true });
  writeFileSync(join(temporary, 'src/index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="/"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><consumer-root></consumer-root></body></html>');
  writeFileSync(join(temporary, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, skipLibCheck: true, experimentalDecorators: true, target: 'ES2022', module: 'preserve', moduleResolution: 'bundler', lib: ['ES2022', 'DOM'], types: [] }, angularCompilerOptions: { strictTemplates: true }, files: ['src/main.ts'] }));
  writeFileSync(join(temporary, 'angular.json'), JSON.stringify({ version: 1, cli: { analytics: false }, projects: { consumer: { projectType: 'application', root: '', architect: { build: { builder: '@angular/build:application', options: { browser: 'src/main.ts', index: 'src/index.html', tsConfig: 'tsconfig.json', styles: ['src/styles.css'], outputPath: { base: 'dist', browser: '' }, optimization: { scripts: true, styles: true, fonts: false } } } } } } }));
  run(['install', '--ignore-scripts', '--no-audit', '--no-fund']);
  assert(!readdirSync(join(temporary, 'node_modules')).includes('tailwindcss'), 'Consumer must build without Tailwind.');
  run(['exec', '--', 'ng', 'build', 'consumer']);
  const css = readdirSync(join(temporary, 'dist')).filter(f => f.endsWith('.css')).map(f => readFileSync(join(temporary, 'dist', f), 'utf8')).join('\n');
  assert(!/@(?:import|tailwind|source|apply|custom-variant)\b/.test(css), 'Uncompiled CSS reached the consumer.');
  assert(css.includes('.good-workspace') && css.includes('.good-password-reveal') && css.includes('.good-chat-composer'), 'Missing shared control styles.');
  console.log('Independent packed-package consumer built successfully without source aliases, Studio assets, or Tailwind.');
} finally {
  if (keep) console.log(`Consumer retained for browser verification: ${temporary}`);
  else rmSync(temporary, { recursive: true, force: true });
}
