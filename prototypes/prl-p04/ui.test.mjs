import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {fakeDb} from './test-db.mjs';
import {parseBackup} from './inventory.mjs';
// Standalone script in a small event harness, not a real browser.
const flush=()=>new Promise(r=>setImmediate(r));
async function harness(db){
 const html=readFileSync(new URL('preview.html',import.meta.url),'utf8'),nodes=new Map();
 class El{
  constructor(){this.dataset={};this.attrs={};this.children=[];this.listeners={};this.hidden=false;this.disabled=false;this.value='';this.scrollTop=0;this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){}};}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
  focus(){this.focused=true}
  append(...items){for(const e of items){e.parent=this;this.children.push(e)}}
  replaceChildren(){this.children=[]}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this)}
  async fire(type='click',opts={}){if(type==='click'&&this.disabled)return;for(const f of this.listeners[type]??[])await f({preventDefault(){},...opts});await flush();}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))nodes.set(id,new El());
 const n=id=>nodes.get(id);n('filter').value='all';
 const tabs=['dive','workshop','collection'].map(v=>{const e=n('tab-'+v);e.dataset.view=v;return e});
 const document={getElementById:n,querySelectorAll:q=>q==='[data-view]'?tabs:[],createElement:()=>new El(),body:new El()};
 const indexedDB={open(){const req={result:db};queueMicrotask(()=>req.onsuccess());return req}};
 vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1],{document,indexedDB,structuredClone,console,setTimeout:f=>f(),crypto:{getRandomValues(a){a[0]=25;return a}},confirm:()=>true});
 await flush();return {n,tabs,spot:id=>n('spots').children.find(e=>e.dataset.key===id)};
}
test('interactive collection, refresh during reveal, assignment and safe restore',async()=>{
 const db=fakeDb();let {n,tabs,spot}=await harness(db);
 assert.match(n('save-status').textContent,/revision 0/);
 await spot('1-shell-a').fire();assert.equal(n('shell-count').textContent,1);
 await n('open-workshop').fire();await n('shell-action').fire();await n('shell-action').fire();
 assert.match(n('workshop-title').textContent,/3 pearls/);assert.equal(n('pearl-count').textContent,0);
 ({n,tabs,spot}=await harness(db));await tabs[1].fire();assert.match(n('workshop-title').textContent,/3 pearls/);
 await n('shell-action').fire();assert.equal(n('pearl-count').textContent,3);await tabs[2].fire();
 assert.match(n('ownership-summary').textContent,/3 available/);await n('backup-text').fire();const backup=n('backup-input').value;assert.equal(parseBackup(backup).pearls.length,3);
 await n('begin-draft').fire();await n('inventory-grid').children[0].fire();assert.match(n('ownership-summary').textContent,/1 reserved/);await n('save-draft').fire();
 assert.match(n('ownership-summary').textContent,/1 assigned/);await n('backup-text').fire();assert.equal(parseBackup(n('backup-input').value).pieces.length,1);
 n('backup-input').value='invalid';await n('restore-save').fire();assert.match(n('save-status').textContent,/Backup rejected/);
 n('backup-input').value=backup;await n('restore-save').fire();assert.match(n('ownership-summary').textContent,/3 available/);await n('recover-save').fire();assert.match(n('ownership-summary').textContent,/1 assigned/);
 const del=n('saved-pieces').children[0].children[2];await del.fire();assert.match(n('ownership-summary').textContent,/3 available/);
});
test('failed write leaves the uncollected oyster and prior visible counts',async()=>{
 const db=fakeDb();const {n,spot}=await harness(db);db.failNext();await spot('1-shell-a').fire();
 assert.equal(n('shell-count').textContent,0);assert.ok(spot('1-shell-a'));assert.match(n('save-status').textContent,/No unsaved changes/);
 await spot('1-shell-a').fire();assert.equal(n('shell-count').textContent,1);
});
