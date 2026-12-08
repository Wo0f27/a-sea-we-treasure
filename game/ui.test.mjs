import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {fakeDb} from '../prototypes/prl-p04/test-db.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=['audio.mjs','world.mjs','icons.mjs','tutorial.mjs','pearl-catalog.mjs','pearl-generator.mjs','pearl-renderer.mjs','lagoon.mjs','lagoon-art.mjs','workshop.mjs','workshop-art.mjs','jewelry-geometry.mjs','jewelry-model.mjs','jewelry-render.mjs','jewelry-export.mjs','atelier-ui.mjs','collection.mjs','save-store.mjs','app.mjs'].map(p=>readFileSync(new URL(p,import.meta.url),'utf8').replace(/^import .*?;\n/gm,'').replace(/^export /gm,'')).join('\n');
// Event wiring harness only. It does not perform CSS viewport or real browser rendering.
function harness(hash='',saved=new Map(),blocked=false,db=null){
 const elements=new Map(),events={};let scrolls=0;
 class El{
  constructor(id=''){this.id=id;this.attrs={};this.listeners={};this.dataset={};this.hidden=false;this.checked=false;this.disabled=false;this.open=false;this.isConnected=true;this.links=[];this.classList={add:k=>this.attrs[k]=true,remove:k=>delete this.attrs[k]};}
  setAttribute(k,v){this.attrs[k]=v;}getAttribute(k){return this.attrs[k];}removeAttribute(k){delete this.attrs[k];}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
  focus(){this.focused=true;}
  showModal(){this.open=true;}close(){this.open=false;this.fire('close');}
  fire(type='click',opts={}){if(type==='click'&&this.disabled)return;for(const fn of this.listeners[type]??[])fn({target:this,preventDefault(){},...opts});}
  set innerHTML(s){this.markup=s;if(this.id==='scene'){for(const id of this.sceneIds??[]){const prior=elements.get(id);if(prior)prior.isConnected=false;elements.delete(id);}this.sceneIds=[];for(const match of s.matchAll(/ id="([^"]+)"([^>]*)>/g)){const [,id,attrs]=match;const e=new El(id);e.hidden=/\bhidden\b/.test(attrs);e.disabled=/\bdisabled\b/.test(attrs);this.sceneIds.push(id);elements.set(id,e);}}if(this.id==='world-nav'){this.links=[...s.matchAll(/<a class="nav-item" href="([^"]+)"/g)].map(m=>{const e=new El();e.attrs.href=m[1];return e;});}}
  get innerHTML(){return this.markup;}
  querySelectorAll(q){return q==='a'?this.links:[];}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))elements.set(id,new El(id));
 const n=id=>elements.get(id);n('settings-panel').hidden=true;
 const document={getElementById:n,documentElement:new El(),querySelector:()=>new El(),querySelectorAll:()=>[],title:''};
 const location={hash},window={indexedDB:db?{open(){const request={result:db};queueMicrotask(()=>request.onsuccess());return request;}}:undefined,location,history:{replaceState(_a,_b,h){location.hash=h;}},scrollTo(){scrolls++;},addEventListener(k,fn){events[k]=fn;},get localStorage(){if(blocked)throw Error('blocked');return {getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};}};
 vm.runInNewContext(source,{document,window,console,structuredClone});
 return {n,document,window,saved,settled:async()=>{for(let i=0;i<100&&n('save-status').dataset.state==='busy';i++)await new Promise(r=>setImmediate(r));assert.notEqual(n('save-status').dataset.state,'busy');},scrolls:()=>scrolls,visibility:v=>events[v?'pageshow':'pagehide'](),go:h=>{location.hash=h;events.hashchange();}};
}
test('harbor map, cards and guide navigate all five routes and canonicalize invalid hashes',()=>{
 const {n,document,window,go,scrolls}=harness('#typo');assert.equal(window.location.hash,'#harbor');assert.equal(document.title,'A Sea We Treasure');assert.match(n('scene').innerHTML,/harbor\.svg/);
 for(const key of ['dock','workshop','archive','atelier'])assert.match(n('scene').innerHTML,new RegExp('href="#'+key+'"'));
 const expected={dock:'diving-lab.html',workshop:'diving-lab.html',archive:'collection-lab.html',atelier:'atelier-lab.html'};
 for(const key of Object.keys(expected)){go('#'+key);assert.match(n('scene').innerHTML,new RegExp(expected[key].replace('.','\\.')));assert.ok(n('scene-title').focused);assert.equal(n('world-nav').links.filter(a=>a.attrs['aria-current']==='page').length,1);assert.equal(n('world-nav').links.find(a=>a.attrs['aria-current']==='page').attrs.href,'#'+key);}
 go('#dock');assert.match(document.title,/Diving Dock/);go('#harbor');assert.match(n('scene').innerHTML,/harbor\.svg/);assert.equal(scrolls(),6);
});
test('direct deep link, bell feedback, guide dismissal and return of preference',()=>{
 const {n,document,go,saved}=harness('#archive');assert.match(document.title,/Pearl Archive/);assert.equal(n('guide'),undefined);go('#harbor');
 n('harbor-bell').fire();assert.match(n('harbor-feedback').textContent,/chime/);assert.equal(n('harbor-bell').attrs.ring,true);
 n('dismiss-guide').fire();assert.equal(n('guide').hidden,true);assert.equal(n('guide-pref').checked,false);assert.ok(n('settings-button').focused);
 go('#dock');go('#harbor');assert.equal(n('guide').hidden,true);
 const reloaded=harness('#harbor',saved);assert.equal(reloaded.n('guide').hidden,true);
 reloaded.n('settings-button').fire();assert.equal(reloaded.n('settings-panel').hidden,false);assert.ok(reloaded.n('motion-pref').focused);
 reloaded.n('guide-pref').checked=true;reloaded.n('guide-pref').fire('change');assert.equal(reloaded.n('guide').hidden,false);
 reloaded.n('motion-pref').checked=true;reloaded.n('motion-pref').fire('change');assert.equal(reloaded.document.documentElement.dataset.reduceMotion,'true');
 reloaded.n('settings-panel').fire('keydown',{key:'Escape'});assert.equal(reloaded.n('settings-panel').hidden,true);assert.ok(reloaded.n('settings-button').focused);
});
test('storage blocked: navigation and session preferences still work',()=>{
 const {n,go,document}=harness('#harbor',new Map(),true);n('dismiss-guide').fire();assert.equal(n('guide').hidden,true);assert.match(n('pref-status').textContent,/visit only/);
 n('motion-pref').checked=true;n('motion-pref').fire('change');assert.equal(document.documentElement.dataset.reduceMotion,'true');go('#workshop');go('#harbor');assert.equal(n('guide').hidden,true);
});
test('Goma opens a location-specific tutorial with reversible steps, finish and focus return',()=>{
 const {n,go}=harness('#harbor');assert.match(n('scene').innerHTML,/Goma/);n('scene-help').fire();
 assert.equal(n('tutorial-dialog').open,true);assert.equal(n('tutorial-back').disabled,true);assert.match(n('tutorial-title').textContent,/harbor/);assert.match(n('tutorial-progress').textContent,/Step 1 of 4/);
 n('tutorial-next').fire();assert.match(n('tutorial-step-title').textContent,/dock/);n('tutorial-back').fire();assert.match(n('tutorial-progress').textContent,/Step 1/);
 for(let i=0;i<3;i++)n('tutorial-next').fire();assert.equal(n('tutorial-next').textContent,'Got it!');n('tutorial-next').fire();assert.equal(n('tutorial-dialog').open,false);assert.ok(n('scene-help').focused);
 for(const key of ['dock','workshop','archive','atelier']){go('#'+key);assert.match(n('scene').innerHTML,/Goma/);n('help-button').fire();assert.equal(n('tutorial-dialog').open,true);assert.equal(n('tutorial-progress').textContent,'Step 1 of 4');n('tutorial-skip').fire();assert.equal(n('tutorial-dialog').open,false);}
 go('#dock');n('help-button').fire();go('#workshop');assert.equal(n('tutorial-dialog').open,false);assert.ok(n('scene-title').focused);
});
test('dismissed guide bubbles leave persistent Help available; guide setting restores them',()=>{
 const {n,go}=harness('#harbor');n('dismiss-guide').fire();go('#atelier');assert.equal(n('location-guide').hidden,true);
 n('help-button').fire();assert.match(n('tutorial-title').textContent,/jewelry/);n('tutorial-dialog').close();
 n('guide-pref').checked=true;n('guide-pref').fire('change');assert.equal(n('location-guide').hidden,false);n('scene-help').fire();assert.equal(n('tutorial-dialog').open,true);
});

test('integrated lagoon collects by single tap, uncovers, retains basket across navigation and renews',()=>{
 const {n,go,saved}=harness('#dock');
 assert.match(n('scene').innerHTML,/Shallow Lagoon/);assert.match(n('scene').innerHTML,/lagoon-count">0/);
 const oyster=n('lagoon-spot-1-oyster-a'),sand=n('lagoon-spot-1-sand-a'),fish=n('lagoon-spot-1-fish-a');
 fish.fire();assert.match(n('lagoon-message').textContent,/fish/);assert.equal(n('lagoon-count').textContent,0);
 oyster.fire('click',{detail:0});assert.equal(oyster.disabled,true);assert.equal(n('lagoon-count').textContent,1);assert.ok(sand.focused);
 oyster.fire();assert.equal(n('lagoon-count').textContent,1);
 sand.fire();assert.equal(sand.attrs['aria-label'],'Collect oyster');assert.equal(n('lagoon-count').textContent,1);
 sand.fire();assert.equal(n('lagoon-count').textContent,2);assert.match(n('lagoon-remaining').textContent,/4 to find/);
 go('#workshop');assert.match(n('scene').innerHTML,/2 unopened shells/);assert.match(n('scene').innerHTML,/Your treasure book keeps/);
 go('#harbor');assert.match(n('scene').innerHTML,/2 unopened shells waiting/);
 go('#dock');assert.match(n('scene').innerHTML,/lagoon-count">2/);assert.equal(n('lagoon-spot-1-oyster-a').disabled,true);
 n('new-dive').fire();assert.ok(n('new-dive').focused);assert.match(n('scene').innerHTML,/Dive 2/);assert.match(n('scene').innerHTML,/lagoon-count">2/);
 n('lagoon-spot-2-oyster-a').fire();assert.equal(n('lagoon-count').textContent,3);
 assert.equal(saved.size,0);assert.match(harness('#dock',saved).n('scene').innerHTML,/lagoon-count">0/);
});
test('lagoon functions without storage and Goma gives the integrated tutorial',()=>{
 const {n,go}=harness('#dock',new Map(),true);n('lagoon-spot-1-oyster-b').fire();assert.equal(n('lagoon-count').textContent,1);
 n('help-button').fire();assert.match(n('tutorial-intro').textContent,/lagoon is ready/);
 assert.match(n('tutorial-step-body').textContent,/already in the lagoon/);
 n('tutorial-skip').fire();go('#workshop');assert.match(n('scene').innerHTML,/1 unopened shell/);
});
test('integrated workshop opens three stages, preserves reveal on navigation, collects once and updates dock and archive',()=>{
 const {n,go,saved}=harness('#dock');n('lagoon-spot-1-oyster-a').fire();n('lagoon-spot-1-oyster-b').fire();go('#workshop');
 assert.equal(n('workshop-count').textContent,'2 unopened shells');assert.equal(n('workshop-title').textContent,'A little surprise awaits');assert.equal(n('next-shell').disabled,true);
 n('shell-action').fire();assert.match(n('shell-tap-label').textContent,/reveal/);assert.equal(n('workshop-pearls').textContent,'0 pearls');
 go('#dock');go('#workshop');assert.match(n('shell-tap-label').textContent,/reveal/);
 n('shell-action').fire();assert.equal(n('workshop-title').textContent,'You found 3 pearls!');assert.match(n('reveal-details').innerHTML,/Matched set/);assert.equal(n('workshop-pearls').textContent,'0 pearls');
 go('#harbor');go('#workshop');assert.equal(n('workshop-title').textContent,'You found 3 pearls!');
 n('shell-action').fire();assert.equal(n('shell-action').disabled,true);assert.equal(n('workshop-pearls').textContent,'3 pearls');assert.equal(n('workshop-count').textContent,'1 unopened shell');assert.ok(n('next-shell').focused);
 assert.match(n('pearl-tray').innerHTML,/Ivory round pearl/);n('shell-action').fire();assert.equal(n('workshop-pearls').textContent,'3 pearls');
 n('next-shell').fire();assert.equal(n('workshop-title').textContent,'A little surprise awaits');assert.ok(n('shell-action').focused);
 go('#dock');assert.match(n('scene').innerHTML,/lagoon-count">1/);go('#archive');assert.equal(n('archive-count').textContent,'3 pearls');
 assert.equal(saved.size,0);
});
test('empty workshop and depleted basket are safe in storage-denied session fallback',()=>{
 const {n,go,saved}=harness('#workshop');assert.equal(n('shell-action').disabled,true);assert.equal(n('next-shell').disabled,true);assert.match(n('pearl-tray').innerHTML,/will appear/);
 go('#dock');n('lagoon-spot-1-oyster-a').fire();go('#workshop');for(let i=0;i<3;i++)n('shell-action').fire();assert.equal(n('workshop-count').textContent,'0 unopened shells');assert.equal(n('next-shell').disabled,true);assert.equal(n('tray-summary').textContent,'3 pearls');
 go('#dock');n('new-dive').fire();n('lagoon-spot-2-oyster-a').fire();go('#workshop');assert.equal(n('workshop-title').textContent,'A little surprise awaits');assert.equal(n('tray-summary').textContent,'3 pearls');
 const reset=harness('#workshop',saved);assert.equal(reset.n('tray-summary').textContent,'0 pearls');assert.equal(reset.n('shell-action').disabled,true);
});


test('production app saves, reloads partial openings, collects once, and favorites persist',async()=>{
 const db=fakeDb(),a=harness('#dock',new Map(),false,db);await a.settled();assert.equal(a.n('save-status').dataset.state,'saved');
 a.n('lagoon-spot-1-oyster-a').fire();a.go('#workshop');a.n('shell-action').fire();await a.settled();
 const b=harness('#workshop',new Map(),false,db);await b.settled();assert.match(b.n('shell-tap-label').textContent,/reveal/);
 b.n('shell-action').fire();await b.settled();
 const c=harness('#workshop',new Map(),false,db);await c.settled();assert.equal(c.n('workshop-title').textContent,'You found 3 pearls!');
 c.n('shell-action').fire();await c.settled();c.go('#archive');assert.equal(c.n('archive-count').textContent,'3 pearls');assert.equal(c.n('catalog-count').textContent,'1 / 13');
 c.n('archive-grid').fire('click',{target:{closest:()=>({id:'favorite-pearl-1-0-0'})}});await c.settled();assert.equal(c.n('favorite-count').textContent,1);
 const d=harness('#archive',new Map(),false,db);await d.settled();assert.equal(d.n('favorite-count').textContent,1);d.n('archive-favorite').checked=true;d.n('archive-favorite').fire('change');assert.match(d.n('archive-results').textContent,/1 matching/);
 d.n('archive-clear').fire();d.n('archive-catalog').fire();assert.match(d.n('archive-results').textContent,/1 discovered/);
});
test('restore UI validates first, blocks invalid JSON, then replaces only on explicit confirm; previous save recoverable',async()=>{
 const db=fakeDb(),h=harness('#archive',new Map(),false,db);await h.settled();h.n('backup-text').fire();const empty=h.n('backup-input').value;
 h.go('#dock');h.n('lagoon-spot-1-oyster-a').fire();h.go('#workshop');for(let i=0;i<3;i++)h.n('shell-action').fire();await h.settled();h.go('#archive');
 h.n('backup-input').value='bad';h.n('backup-input').fire('input');h.n('backup-validate').fire();assert.equal(h.n('restore-confirm').disabled,true);assert.equal(h.n('archive-count').textContent,'3 pearls');
 h.n('backup-input').value=empty;h.n('backup-validate').fire();assert.equal(h.n('restore-confirm').disabled,false);assert.equal(h.n('archive-count').textContent,'3 pearls');
 h.n('restore-confirm').fire();await h.settled();assert.equal(h.n('archive-count').textContent,'0 pearls');
 h.n('backup-recover').fire();await new Promise(r=>setImmediate(r));assert.match(h.n('backup-message').textContent,/Valid backup: 3 pearls/);
 h.n('restore-confirm').fire();await h.settled();assert.equal(h.n('archive-count').textContent,'3 pearls');
});
test('storage failure and stale tab surface warning and do not overwrite committed rewards',async()=>{
 const db=fakeDb(),a=harness('#dock',new Map(),false,db);await a.settled();const b=harness('#dock',new Map(),false,db);await b.settled();
 a.n('lagoon-spot-1-oyster-a').fire();await a.settled();
 b.n('lagoon-spot-1-oyster-b').fire();await b.settled();assert.equal(b.n('save-status').dataset.state,'warning');assert.match(b.n('save-status').textContent,/another tab/);
 db.failNext();a.n('lagoon-spot-1-oyster-c').fire();await a.settled();assert.equal(a.n('save-status').dataset.state,'warning');
 const c=harness('#dock',new Map(),false,db);await c.settled();assert.match(c.n('scene').innerHTML,/lagoon-count">1/);assert.equal(c.n('lagoon-spot-1-oyster-a').disabled,true);
});

test('atelier UI adds actual collected pearls, persists draft, saves piece and returns pearls on confirmed dismantle',async()=>{
 const db=fakeDb(),a=harness('#dock',new Map(),false,db);await a.settled();
 a.n('lagoon-spot-1-oyster-a').fire();a.go('#workshop');for(let i=0;i<3;i++)a.n('shell-action').fire();await a.settled();
 a.go('#atelier');a.n('jewel-new').fire();const add=id=>a.n('jewel-inventory').fire('click',{target:{closest:()=>({dataset:{jewelAdd:id}})}});
 add('pearl-1-0-0');add('pearl-1-0-1');assert.equal(a.n('jewel-count').textContent,'2 pearls');assert.match(a.n('jewel-preview').innerHTML,/bracelet preview/);
 a.n('jewel-type-cards').fire('click',{target:{closest:()=>({dataset:{jewelChoice:'necklace'}})}});a.n('jewel-pendant').fire();await a.settled();
 a.go('#archive');assert.match(a.n('archive-grid').innerHTML,/Reserved/);
 const b=harness('#atelier',new Map(),false,db);await b.settled();assert.equal(b.n('jewel-count').textContent,'2 pearls');assert.match(b.n('jewel-preview').innerHTML,/necklace preview/);
 b.n('jewel-save').fire();await b.settled();assert.match(b.n('jewel-message').textContent,/saved/);assert.match(b.n('jewel-saved').innerHTML,/My little treasure/);
 b.go('#archive');assert.match(b.n('archive-grid').innerHTML,/Assigned/);b.go('#atelier');
 b.n('jewel-saved').fire('click',{target:{closest:()=>({dataset:{jewelDelete:'piece-1'}})}});assert.equal(b.n('jewel-confirm').hidden,false);
 b.n('jewel-confirm-delete').fire();await b.settled();assert.match(b.n('jewel-saved').innerHTML,/No saved jewelry/);b.go('#archive');assert.doesNotMatch(b.n('archive-grid').innerHTML,/Assigned|Reserved/);
});

test('expanded atelier type-specific controls and material swatch preserve two-earring draft through save',async()=>{
 const db=fakeDb(),a=harness('#dock',new Map(),false,db);await a.settled();
 a.n('lagoon-spot-1-oyster-a').fire();a.go('#workshop');for(let i=0;i<3;i++)a.n('shell-action').fire();await a.settled();
 a.go('#atelier');a.n('jewel-new').fire();a.n('jewel-type-cards').fire('click',{target:{closest:()=>({dataset:{jewelChoice:'earrings'}})}});
 assert.equal(a.n('jewel-arrangement-label').hidden,true);assert.match(a.n('jewel-type-hint').textContent,/two separate/);
 const add=id=>a.n('jewel-inventory').fire('click',{target:{closest:()=>({dataset:{jewelAdd:id}})}});
 add('pearl-1-0-0');assert.equal(a.n('jewel-save').disabled,true);add('pearl-1-0-1');assert.equal(a.n('jewel-save').disabled,false);
 a.n('jewel-style-cards').fire('click',{target:{closest:()=>({dataset:{jewelChoice:'drop'}})}});
 a.n('jewel-metal-swatches').fire('click',{target:{closest:()=>({dataset:{jewelMetal:'dark'}})}});
 assert.match(a.n('jewel-preview').innerHTML,/earrings preview/);
 a.n('jewel-type-cards').fire('click',{target:{closest:()=>({dataset:{jewelChoice:'ring'}})}});assert.match(a.n('jewel-preview').innerHTML,/earrings preview/);assert.match(a.n('jewel-message').textContent,/Remove extras/);
 await a.settled();a.n('jewel-save').fire();await a.settled();assert.match(a.n('jewel-saved').innerHTML,/Earrings \(pair\)/);
 const b=harness('#atelier',new Map(),false,db);await b.settled();assert.match(b.n('jewel-preview').innerHTML,/earrings preview/);assert.match(b.n('jewel-preview').innerHTML,/#4c505f/);
});

test('living fish use separate art and routes; repeated taps and motion preference do not change the basket',async()=>{
 const h=harness('#dock',new Map(),false,fakeDb());await h.settled();
 const {n,go,document}=h,markup=n('scene').innerHTML;
 assert.match(markup,/class="lagoon-spot fish fish-a"/);
 assert.match(markup,/class="lagoon-spot fish fish-b"/);
 assert.equal((markup.match(/class="fish-facing"/g)||[]).length,2);
 assert.match(markup,/#b5dcd9/);
 for(let i=0;i<10;i++){n('lagoon-spot-1-fish-a').fire();n('lagoon-spot-1-fish-b').fire();}
 assert.equal(n('lagoon-count').textContent,0);assert.equal(n('lagoon-remaining').textContent,'6 to find');
 assert.match(n('lagoon-message').textContent,/fish.*bubbles/);
 assert.equal(n('lagoon-spot-1-fish-a').attrs.react,true);
 n('motion-pref').checked=true;n('motion-pref').fire('change');await h.settled();
 assert.equal(document.documentElement.dataset.reduceMotion,'true');
 n('lagoon-spot-1-fish-a').fire();assert.equal(n('lagoon-count').textContent,0);
 n('lagoon-spot-1-oyster-a').fire();await h.settled();assert.equal(n('lagoon-count').textContent,1);
 go('#workshop');assert.equal(n('lagoon-spot-1-fish-a'),undefined);go('#dock');
 assert.match(n('scene').innerHTML,/lagoon-count">1/);
 n('new-dive').fire();await h.settled();assert.match(n('scene').innerHTML,/lagoon-spot-2-fish-b/);
});

test('crab and jellyfish give distinct feedback without saving or altering oyster progress',async()=>{
 const db=fakeDb();let transactions=0;const transaction=db.transaction;db.transaction=(...args)=>{transactions++;return transaction(...args);};
 const h=harness('#dock',new Map(),false,db);await h.settled();const before=transactions;
 const {n,go,document}=h;
 assert.match(n('scene').innerHTML,/class="lagoon-spot jelly"/);
 assert.match(n('scene').innerHTML,/class="lagoon-seabed"/);
 assert.match(n('scene').innerHTML,/class="lagoon-spot crab"/);
 const jelly=n('lagoon-spot-1-jelly-a'),crab=n('lagoon-spot-1-crab-a');
 for(let i=0;i<8;i++){
  jelly.fire();assert.match(n('lagoon-message').textContent,/jellyfish.*glows/);
  crab.fire();assert.match(n('lagoon-message').textContent,/crab.*waves/);
 }
 assert.equal(jelly.attrs.react,true);assert.equal(crab.attrs.react,true);await h.settled();assert.equal(transactions,before);
 assert.equal(n('lagoon-count').textContent,0);assert.equal(n('lagoon-remaining').textContent,'6 to find');
 n('motion-pref').checked=true;n('motion-pref').fire('change');await h.settled();assert.equal(document.documentElement.dataset.reduceMotion,'true');
 jelly.fire();crab.fire();assert.equal(n('lagoon-count').textContent,0);
 n('lagoon-spot-1-oyster-a').fire();await h.settled();assert.equal(n('lagoon-count').textContent,1);
 go('#workshop');assert.equal(n('lagoon-spot-1-crab-a'),undefined);go('#dock');
 assert.ok(n('lagoon-spot-1-jelly-a'));n('new-dive').fire();await h.settled();
 assert.ok(n('lagoon-spot-2-jelly-a'));assert.ok(n('lagoon-spot-2-crab-a'));assert.match(n('scene').innerHTML,/lagoon-count">1/);
});

test('interactive seabed objects respond to taps and preserve collection counts',async()=>{
 const h=harness('#dock',new Map(),false,fakeDb());await h.settled();
 for(const [id,copy] of [['kelp-a',/seaweed sways/],['coral-a',/coral releases/],['stone-a',/cloud of sand/],['anemone-a',/anemone curls/]]){
  const target=h.n('lagoon-spot-1-'+id);target.fire();assert.match(h.n('lagoon-message').textContent,copy);assert.equal(target.attrs.react,true);
 }
 assert.equal(h.n('lagoon-count').textContent,0);assert.equal(h.n('lagoon-remaining').textContent,'6 to find');
 h.n('lagoon-spot-1-oyster-a').fire();await h.settled();assert.equal(h.n('lagoon-count').textContent,1);
});

test('scenic layers are decorative and do not change dive interactions',async()=>{
 const h=harness('#dock',new Map(),false,fakeDb());await h.settled();
 const markup=h.n('scene').innerHTML;
 assert.match(markup,/class="lagoon-atmosphere" aria-hidden="true"/);
 assert.match(markup,/lagoon-current far/);assert.match(markup,/lagoon-current near/);
 assert.equal((markup.match(/<i style="--mx:/g)||[]).length,12);
 h.n('lagoon-spot-1-oyster-a').fire();await h.settled();assert.equal(h.n('lagoon-count').textContent,1);
 h.go('#workshop');assert.doesNotMatch(h.n('scene').innerHTML,/lagoon-atmosphere/);
});

test('occasional visitor appears only on alternating dives and reacts without rewards',async()=>{
 const h=harness('#dock',new Map(),false,fakeDb());await h.settled();
 assert.doesNotMatch(h.n('scene').innerHTML,/lagoon-encounter/);
 h.n('new-dive').fire();await h.settled();
 assert.match(h.n('scene').innerHTML,/lagoon-encounter/);
 h.n('lagoon-spot-2-guest-turtle').fire();assert.match(h.n('lagoon-message').textContent,/turtle paddles/);
 assert.equal(h.n('lagoon-count').textContent,0);assert.equal(h.n('lagoon-remaining').textContent,'6 to find');
 h.go('#workshop');h.go('#dock');assert.ok(h.n('lagoon-spot-2-guest-turtle'));
 h.n('new-dive').fire();await h.settled();assert.doesNotMatch(h.n('scene').innerHTML,/lagoon-encounter/);
});

test('sound control defaults off, persists independently and is safe on unsupported browsers',()=>{
 const h=harness('#dock');assert.equal(h.n('sound-pref').checked,false);
 h.n('sound-pref').checked=true;h.n('sound-pref').fire('change');assert.match(h.n('sound-status').textContent,/unavailable/);
 assert.equal(h.saved.get('a-sea-we-treasure-audio-v1'),'true');
 const r=harness('#dock',h.saved);assert.equal(r.n('sound-pref').checked,true);
 r.n('sound-pref').checked=false;r.n('sound-pref').fire('change');assert.equal(r.saved.get('a-sea-we-treasure-audio-v1'),'false');
});

test('page lifecycle pauses decorative motion and resumes without changing the basket',()=>{
 const h=harness('#dock'),before=h.n('lagoon-count').textContent;
 assert.equal(h.document.documentElement.dataset.pageHidden,'false');
 h.visibility(false);assert.equal(h.document.documentElement.dataset.pageHidden,'true');
 h.visibility(true);assert.equal(h.document.documentElement.dataset.pageHidden,'false');
 assert.equal(h.n('lagoon-count').textContent,before);
});
test('atelier uses visual tap choices without numerical or gradient editors',async()=>{
 const a=harness('#atelier');await a.settled();a.n('jewel-new').fire();
 assert.match(a.n('scene').innerHTML,/jewel-type-cards/);
 assert.doesNotMatch(a.n('scene').innerHTML,/type="number"|type="range"|jewel-gap-label|jewel-length-label/);
 assert.match(a.n('jewel-type-cards').innerHTML,/aria-pressed="true"/);
 a.n('jewel-presentation').fire('click',{target:{closest:()=>({dataset:{presentation:'ivory'}})}});
 assert.equal(a.n('jewel-preview').dataset.presentation,'ivory');
});


test('fishing casts, checks bobber and reels once without changing dive progress',async()=>{
 const a=harness('#dock');await a.settled();const n=a.n;
 const count=n('lagoon-count').textContent,remaining=n('lagoon-remaining').textContent;
 n('mode-fish').fire();assert.equal(n('dive-layout').hidden,true);
 n('fishing-action').fire();assert.equal(n('fishing-action').textContent,'Check bobber');
 n('fishing-action').fire();assert.equal(n('fishing-action').textContent,'Reel in');
 n('fishing-action').fire();assert.equal(n('fishing-action').textContent,'Cast again');assert.equal(n('fishing-basket').textContent,'1 unopened shell');
 n('mode-dive').fire();assert.equal(n('dive-layout').hidden,false);assert.equal(n('lagoon-remaining').textContent,'6 to find');
 a.go('#workshop');assert.match(n('workshop-count').textContent,/1 unopened shell/);
});
test('fished shell survives browser reload and opens exactly once',async()=>{
 const db=fakeDb(),a=harness('#dock',new Map(),false,db);await a.settled();
 a.n('mode-fish').fire();for(let i=0;i<3;i++)a.n('fishing-action').fire();await a.settled();
 const b=harness('#workshop',new Map(),false,db);await b.settled();
 assert.match(b.n('workshop-count').textContent,/1 unopened shell/);
 for(let i=0;i<3;i++)b.n('shell-action').fire();await b.settled();
 assert.match(b.n('workshop-count').textContent,/0 unopened shells/);
 const c=harness('#workshop',new Map(),false,db);await c.settled();assert.match(c.n('workshop-count').textContent,/0 unopened shells/);
});
