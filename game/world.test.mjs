import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {LOCATIONS,ROUTES,DESTINATIONS,MAP_PINS,GUIDE,resolveRoute,routeHash,validatePreferences,loadPreferences,savePreferences,PREF_KEY} from './world.mjs';
test('all world routes are explicit, ordered and protected against unknown names',()=>{
 assert.deepEqual(ROUTES,['harbor','dock','workshop','archive','atelier']);
 for(const key of ROUTES){assert.equal(resolveRoute(routeHash(key)),key);assert.ok(ROUTES.includes(LOCATIONS[key].next));}
 for(const invalid of ['', '#', '#__proto__','#constructor','#%64ock','#not-there','#Dock',null])assert.equal(resolveRoute(invalid),'harbor');
 assert.throws(()=>routeHash('unknown'));assert.deepEqual(GUIDE.map(g=>g.location),DESTINATIONS);
});
test('map pins are unique, reachable, and artwork and preview links are meaningful',()=>{
 assert.deepEqual(Object.keys(MAP_PINS).sort(),[...DESTINATIONS].sort());
 for(const p of Object.values(MAP_PINS)){assert.ok(p.x>=10&&p.x<=90&&p.y>=10&&p.y<=85);}
 for(const key of DESTINATIONS){const l=LOCATIONS[key];assert.ok(existsSync(new URL('art/'+l.art+'.svg',import.meta.url)));assert.match(l.preview,/^\.\/[a-z-]+\.html$/);assert.ok(l.milestone&&l.title&&l.description);}
 assert.ok(existsSync(new URL('art/harbor.svg',import.meta.url)));
});
test('preferences persist independently, malformed or blocked storage fails safely',()=>{
 const cache=new Map(),store={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
 assert.deepEqual(loadPreferences(store),{version:1,guideDismissed:false,reduceMotion:false});
 assert.ok(savePreferences(store,{version:1,guideDismissed:true,reduceMotion:true,inventory:['must not store']}));
 assert.deepEqual(loadPreferences(store),{version:1,guideDismissed:true,reduceMotion:true});assert.ok(!cache.get(PREF_KEY).includes('inventory'));
 cache.set(PREF_KEY,'invalid');assert.deepEqual(loadPreferences(store),validatePreferences(null));
 assert.deepEqual(loadPreferences(null),validatePreferences(null));assert.equal(savePreferences(null,validatePreferences(null)),false);
 assert.deepEqual(validatePreferences({version:2,guideDismissed:true,reduceMotion:true}),validatePreferences(null));
});
test('static document has unique IDs, relative app paths, labeled settings controls and mobile nav',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 for(const [,path] of html.matchAll(/(?:href|src)="(\.\/game\/[^"]+)"/g))assert.ok(existsSync(new URL('../'+path,import.meta.url)));
 for(const [,id] of html.matchAll(/aria-controls="([^"]+)"/g))assert.ok(ids.includes(id));
 const css=readFileSync(new URL('style.css',import.meta.url),'utf8');assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);assert.match(css,/env\(safe-area-inset-bottom\)/);assert.match(css,/prefers-reduced-motion:reduce/);
});
