import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=['world.mjs','icons.mjs','tutorial.mjs','app.mjs'].map(p=>readFileSync(new URL(p,import.meta.url),'utf8').replace(/^import .*?;\n/gm,'').replace(/^export /gm,'')).join('\n');
// Event wiring harness only. It does not perform CSS viewport or real browser rendering.
function harness(hash='',saved=new Map(),blocked=false){
 const elements=new Map(),events={};let scrolls=0;
 class El{
  constructor(id=''){this.id=id;this.attrs={};this.listeners={};this.dataset={};this.hidden=false;this.checked=false;this.disabled=false;this.open=false;this.isConnected=true;this.links=[];this.classList={add:k=>this.attrs[k]=true,remove:k=>delete this.attrs[k]};}
  setAttribute(k,v){this.attrs[k]=v;}getAttribute(k){return this.attrs[k];}removeAttribute(k){delete this.attrs[k];}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
  focus(){this.focused=true;}
  showModal(){this.open=true;}close(){this.open=false;this.fire('close');}
  fire(type='click',opts={}){if(type==='click'&&this.disabled)return;for(const fn of this.listeners[type]??[])fn({target:this,preventDefault(){},...opts});}
  set innerHTML(s){this.markup=s;if(this.id==='scene'){for(const id of ['scene-title','guide','dismiss-guide','harbor-bell','harbor-feedback','scene-help','location-guide']){const prior=elements.get(id);if(prior)prior.isConnected=false;elements.delete(id);}for(const [,id] of s.matchAll(/ id="([^"]+)"/g)){const e=new El(id);e.hidden=id==='guide'&&s.includes('id="guide" hidden');elements.set(id,e);}}if(this.id==='world-nav'){this.links=[...s.matchAll(/<a class="nav-item" href="([^"]+)"/g)].map(m=>{const e=new El();e.attrs.href=m[1];return e;});}}
  get innerHTML(){return this.markup;}
  querySelectorAll(q){return q==='a'?this.links:[];}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))elements.set(id,new El(id));
 const n=id=>elements.get(id);n('settings-panel').hidden=true;
 const document={getElementById:n,documentElement:new El(),querySelector:()=>new El(),querySelectorAll:()=>[],title:''};
 const location={hash},window={location,history:{replaceState(_a,_b,h){location.hash=h;}},scrollTo(){scrolls++;},addEventListener(k,fn){events[k]=fn;},get localStorage(){if(blocked)throw Error('blocked');return {getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};}};
 vm.runInNewContext(source,{document,window,console});
 return {n,document,window,saved,scrolls:()=>scrolls,go:h=>{location.hash=h;events.hashchange();}};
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
