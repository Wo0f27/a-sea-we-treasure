// Regenerate the standalone file for owner review without a deployment or server.
import {readFile,writeFile} from 'node:fs/promises';
const read=path=>readFile(new URL(path,import.meta.url),'utf8');
const [html,css,catalog,renderer,app]=await Promise.all(['index.html','style.css','catalog.mjs','renderer.mjs','app.mjs'].map(read));
const source=[catalog,renderer,app].map(s=>s.replace(/^import .*?;\n/gm,'').replace(/^export /gm,'')).join('\n');
// A classic script also works when opened directly via file://.
const standalone=html.replace('<link rel="stylesheet" href="./style.css">','<style>\n'+css+'\n</style>').replace('<script type="module" src="./app.mjs"></script>','<script>\n'+source+'\n</script>');
await writeFile(new URL('preview.html',import.meta.url),standalone);
