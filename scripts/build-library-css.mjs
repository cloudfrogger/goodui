import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

const source = new URL('../angular/projects/goodui/src/package.css', import.meta.url);
const target = new URL('../angular/projects/goodui/assets/', import.meta.url);
mkdirSync(target, { recursive: true });
const result = await postcss([tailwindcss({ optimize: true })]).process(readFileSync(source, 'utf8'), {
  from: source.pathname, to: new URL('styles.css', target).pathname, map: false,
});
for (const warning of result.warnings()) throw new Error(warning.toString());
if (/@(?:import|tailwind|source|apply|custom-variant)\b/.test(result.css)) {
  throw new Error('The published stylesheet must contain compiled CSS only.');
}
writeFileSync(new URL('styles.css', target), result.css);
writeFileSync(new URL('tokens.css', target), readFileSync(new URL('../angular/projects/goodui/src/tokens.generated.css', import.meta.url)));
console.log('Compiled standalone GoodUI CSS and tokens; consumers need no Tailwind compiler.');
