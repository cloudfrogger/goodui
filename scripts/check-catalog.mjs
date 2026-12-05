import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const upstream=JSON.parse(readFileSync('upstream/catalog-index.json','utf8'));
const local=JSON.parse(readFileSync('homepage/public/goodui-catalog.json','utf8'));
const extension=JSON.parse(readFileSync('upstream/workspace-extension.json','utf8'));
const expected=[...upstream.components,...extension.components].map(c=>c.selector).sort();
for(const c of extension.components) assert([...readFileSync(c.file,'utf8').matchAll(/selector\s*:\s*['"]([^'"]+)['"]/g)].some(match=>match[1].split(',').map(s=>s.trim()).includes(c.selector)),`Extension source missing: ${c.selector}`);
const publicApi=readFileSync('angular/projects/goodui/src/public-api.ts','utf8');
for(const c of extension.components){const modulePath="./"+c.file.replace("angular/projects/goodui/src/", "").replace(/\.ts$/, "");assert([...publicApi.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)].some(match=>match[1]===modulePath),`Extension not exported publicly: ${c.selector}`);}
const mapped=local.families.flatMap(f=>f.selectors).sort();
assert.deepEqual(mapped,expected,'Every upstream selector must be mapped exactly once.');
assert.equal(local.selectors,expected.length,'Catalog selector count must match the registry.');
const routes=readFileSync('homepage/src/app/reference.routes.ts','utf8')+readFileSync('homepage/src/main.ts','utf8');
for(const family of local.families) assert(routes.includes(`path: '${family.route.slice(1)}'`) || routes.includes(`path:'${family.route.slice(1)}'`),`Missing route: ${family.route}`);
console.log(`Verified ${expected.length} selectors (basis + workspace extension) in ${local.families.length} routed families.`);
