import {readFile,writeFile} from 'node:fs/promises';
const files=['../prl-p01/catalog.mjs','../prl-p01/renderer.mjs','../prl-p02/catalog.mjs','../prl-p02/geometry.mjs','../prl-p02/render.mjs','export.mjs','app.mjs'];
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const [html,css,...sources]=await Promise.all(['index.html','style.css',...files].map(read));
const source=sources.map(s=>s.replace(/^import .*?;\n/gm,'').replace(/^export /gm,'')).join('\n');
const standalone=html.replace('<link rel="stylesheet" href="./style.css">','<style>\n'+css+'\n</style>').replace('<script type="module" src="./app.mjs"></script>','<script>\n'+source+'\n</script>');
await writeFile(new URL('preview.html',import.meta.url),standalone);
