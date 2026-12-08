import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,stat,rm} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {buildPages,LIVE_FILES,REVIEW_LABS} from './build-pages.mjs';
import {LOCATIONS,DESTINATIONS} from './world.mjs';
test('Pages build contains every relative entry, art file and preserved prototype destination',async()=>{
 const out=await mkdtemp(join(tmpdir(),'sea-we-treasure-'));
 try{
  const manifest=await buildPages(out);assert.equal(manifest.length,33);
  for(const path of manifest)assert.ok((await stat(join(out,path))).isFile());
  for(const key of DESTINATIONS){const l=LOCATIONS[key];assert.ok(manifest.includes(l.preview.slice(2)));assert.ok(manifest.includes('game/art/'+l.art+'.svg'));}
  const page=await readFile(join(out,'index.html'),'utf8');
  for(const [,path] of page.matchAll(/(?:src|href)="(\.\/[^"]+)"/g))assert.ok(manifest.includes(path.slice(2).split('?')[0]));
  for(const path of LIVE_FILES.filter(p=>p.endsWith('.mjs'))){const code=await readFile(join(out,path),'utf8');for(const [,ref] of code.matchAll(/from '(\.\/[^']+)'/g))assert.ok(manifest.includes(join(dirname(path),ref.split('?')[0])));}
  for(const path of Object.keys(REVIEW_LABS)){const lab=await readFile(join(out,path),'utf8');for(const [,ref] of lab.matchAll(/href="(\.\/[a-z-]+\.html)"/g))assert.ok(manifest.includes(ref.slice(2)));}
  // Resolve the deployed assets using an arbitrary nested GitHub Pages base.
  const base='https://example.invalid/a-sea-we-treasure/';
  for(const p of LIVE_FILES)assert.ok(new URL('./'+p,base).pathname.startsWith('/a-sea-we-treasure/'));
 }finally{await rm(out,{recursive:true,force:true});}
});

test('Pages runtime uses one release version for entry assets and every app module import',async()=>{
 const page=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const app=await readFile(new URL('./app.mjs',import.meta.url),'utf8');
 const version=page.match(/<meta name="app-version" content="([^"]+)">/)?.[1];
 assert.ok(version);
 assert.ok(page.includes('v'+version+' · Harbor Fishing'));
 for(const file of ['style.css','app.mjs'])assert.ok(page.includes('./game/'+file+'?v='+version+'"'));
 const imports=[...app.matchAll(/from '(\.\/[^']+)'/g)];
 assert.ok(imports.some(([,path])=>path==='./tutorial.mjs?v='+version));
 for(const [,path] of imports)assert.ok(path.endsWith('?v='+version));
 for(const path of LIVE_FILES.filter(p=>p.endsWith('.mjs'))){const code=await readFile(new URL('../'+path,import.meta.url),'utf8');for(const [,ref] of code.matchAll(/from '(\.\/[^']+)'/g))assert.ok(ref.endsWith('?v='+version),'unversioned import '+ref);}
 const tutorial=await import('./tutorial.mjs');
 assert.equal(tutorial.GUIDE_NAME,'Goma');
});

