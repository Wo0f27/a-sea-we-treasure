import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
// Event wiring only, not a browser rendering or layout test.
function harness(){
 const html=readFileSync(new URL('preview.html',import.meta.url),'utf8');
 const nodes=new Map();
 class El {
  constructor(){this.dataset={};this.attrs={};this.children=[];this.listeners={};this.hidden=false;this.disabled=false;this.style={setProperty(){}};this.classList={add(){},remove(){}};}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
  focus(){this.focused=true}
  append(e){this.children.push(e);e.parent=this}
  replaceChildren(){this.children=[]}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this)}
  fire(type='click',opts={}){if(type==='click'&&this.disabled)return;for(const fn of this.listeners[type]??[])fn({preventDefault(){},...opts})}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))nodes.set(id,new El());
 const n=id=>nodes.get(id);
 const tabs=['dive','workshop'].map(v=>{const e=n('tab-'+v);e.dataset.view=v;return e});
 const document={getElementById:n,querySelectorAll:q=>q==='[data-view]'?tabs:[],createElement:()=>new El()};
 vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1],{document,structuredClone,console,setTimeout:f=>f()});
 return {n,tabs,spot:id=>n('spots').children.find(e=>e.dataset.key===id)};
}
test('lagoon taps uncover, collect and react without accumulating ambient rewards',()=>{
 const {n,spot}=harness();
 assert.equal(n('spots').children.length,11);assert.equal(n('open-workshop').disabled,true);
 spot('1-fish-a').fire();assert.equal(n('shell-count').textContent,0);
 spot('1-shell-a').fire();assert.equal(n('shell-count').textContent,1);assert.equal(spot('1-shell-a'),undefined);
 spot('1-sand-a').fire();assert.equal(spot('1-sand-a').attrs['aria-label'],'Collect oyster');assert.equal(n('shell-count').textContent,1);
 spot('1-sand-a').fire();assert.equal(n('shell-count').textContent,2);
 n('new-dive').fire();assert.equal(n('shell-count').textContent,2);assert.equal(n('trip-count').textContent,'Dive 2');assert.equal(n('spots').children.length,11);
});
test('three deliberate shell taps reveal and collect, next shell advances, and tab navigation preserves state',()=>{
 const {n,tabs,spot}=harness();spot('1-shell-a').fire();spot('1-sand-a').fire();spot('1-sand-a').fire();
 n('open-workshop').fire();assert.equal(n('workshop-panel').hidden,false);assert.equal(n('dive-panel').hidden,true);
 const action=n('shell-action');assert.match(n('tap-label').textContent,/loosen/);action.fire();assert.match(n('tap-label').textContent,/reveal/);
 action.fire();assert.match(n('workshop-title').textContent,/found a pearl/);assert.equal(n('pearl-count').textContent,0);
 tabs[1].fire('keydown',{key:'ArrowLeft'});assert.equal(tabs[0].focused,true);tabs[0].fire('click');tabs[1].fire('click');
 assert.match(n('workshop-title').textContent,/found a pearl/);action.fire();assert.equal(n('pearl-count').textContent,1);assert.equal(action.disabled,true);
 action.fire();assert.equal(n('pearl-count').textContent,1);
 n('next-shell').fire();action.fire();action.fire();assert.match(n('workshop-title').textContent,/3 pearls/);action.fire();assert.equal(n('pearl-count').textContent,4);assert.equal(n('pearl-tray').children.length,4);
 n('back-dive').fire();assert.equal(n('dive-panel').hidden,false);assert.equal(n('open-workshop').disabled,true);assert.equal(n('shell-count').textContent,0);
});
