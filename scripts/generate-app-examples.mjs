import './check-app-examples.mjs';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const root=new URL('../homepage/src/app/examples/',import.meta.url);
const sources={};
for(const name of readdirSync(root).filter(entry=>entry.endsWith('.html')).map(entry=>entry.slice(0,-5))) sources[name]={template:readFileSync(new URL(name+'.html',root),'utf8'),logic:readFileSync(new URL(name+'.ts',root),'utf8')};
writeFileSync(new URL('source.generated.ts',root),'// Generated from the actual application templates and TypeScript.\nexport const exampleSources = '+JSON.stringify(sources,null,2)+' as const;\n');
