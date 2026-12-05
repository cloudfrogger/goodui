import { copyFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
if (!existsSync('angular/dist/goodui/package.json')) {
  throw new Error('Build the GoodUI library first: npm run build:lib');
}
await import('./generate-app-examples.mjs');
await import('./check-themes.mjs');
copyFileSync('node_modules/pdfjs-dist/build/pdf.worker.min.mjs', 'homepage/public/pdf.worker.min.mjs');
