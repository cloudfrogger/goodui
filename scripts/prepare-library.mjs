import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

// Ship the worker with the library so consumers need no Studio assets or worker setup.
const worker = readFileSync(new URL('../node_modules/pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url), 'utf8');
writeFileSync(new URL('../angular/projects/goodui/src/lib/pdf-worker.generated.ts', import.meta.url),
  '// Generated from installed pdfjs-dist; do not edit.\nexport default ' + JSON.stringify(worker) + ';\n');

const assets = new URL("../angular/projects/goodui/assets/", import.meta.url);
mkdirSync(assets, { recursive: true });
copyFileSync(new URL("../LICENSE-GoodUI", import.meta.url), new URL("LICENSE-GoodUI", assets));
