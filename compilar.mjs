// Crea un HTML autónomo con los mismos recursos que la versión de desarrollo.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=dirname(fileURLToPath(import.meta.url));
const read=(path,enc='utf8')=>readFileSync(resolve(root,path),enc);
const type={webp:'image/webp',woff:'font/woff'};
const css=read('estilo.css').replace(/url\((assets\/[\w.-]+\.(webp|woff))\)/g,
  (_,path,ext)=>'url("data:'+type[ext]+';base64,'+read(path,'base64')+'")');
const licenses=['Cormorant','DM-Sans'].map(name=>read('assets/OFL-'+name+'.txt')).join('\n');
const html=read('index.html')
  .replace('<link rel="stylesheet" href="estilo.css">',()=>'<style>\n'+css+'\n</style>')
  .replace(/<script src="([\w.-]+\.js)"><\/script>/g,(_,src)=>'<script>\n'+read(src)+'\n</script>')
  .replace('</body>',()=>'<!--\n'+licenses.replaceAll('--','–')+'\n-->\n</body>');
const out=resolve(process.argv[2]||'Onitama.html');
writeFileSync(out,html);
console.log(out);
