import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Lightweight DOM event/state harness. This is not a browser/layout engine.
function harness(){
 const html=readFileSync(new URL('preview.html',import.meta.url),'utf8');
 const nodes=new Map(),selectors=new Map();
 class El {
  constructor(id=''){this.id=id;this.dataset={};this.attrs={};this.children=[];this.listeners={};this.scrollLeft=0;this.hidden=false;this.disabled=false;this.classList={toggle:(k,v)=>this.attrs[k]=v};}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
  focus(){this.focused=true}
  append(e){this.children.push(e)}
  replaceChildren(){this.children=[]}
  set innerHTML(s){this.markup=s;if(this.id==='stage')this.componentNodes=Array.from({length:(s.match(/data-component=/g)||[]).length},()=>new El());}
  get innerHTML(){return this.markup}
  querySelectorAll(q){if(q==='[data-component]')return this.componentNodes??[];if(q==='button')return this.children;return [];}
  fire(type,opts={}){if(type==='click'&&this.disabled)return;const e={target:this,preventDefault(){},...opts};for(const fn of this.listeners[type]??[])fn(e);if(type==='click'&&this.onclick)this.onclick(e)}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))nodes.set(id,new El(id));
 for(const [group,key,values] of [['types','type',['bracelet','necklace']],['metals','metal',['gold','silver','rose']],['arrangements','arrangement',['spread','cluster']]]){
  const buttons=values.map(v=>{const e=new El();e.dataset[key]=v;return e;});nodes.get(group).children=buttons;selectors.set('[data-'+key+']',buttons);
 }
 const tabs=['pearls','base','arrange'].map(v=>{const e=nodes.get('tab-'+v);e.dataset.tab=v;return e;});selectors.set('[data-tab]',tabs);
 const document={getElementById:id=>nodes.get(id),querySelectorAll:q=>selectors.get(q)??[],createElement:()=>new El()};
 const context={document,structuredClone,console};vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1],context);
 return {nodes,tabs,selectors};
}
test('tab controls and preview selection retain the current jewelry',()=>{
 const {nodes,tabs,selectors}=harness(),n=id=>nodes.get(id);
 assert.equal(n('count').textContent,'12 pearls');assert.equal(n('panel-pearls').hidden,false);assert.equal(n('panel-base').hidden,true);
 tabs[1].fire('click');assert.equal(n('panel-base').hidden,false);assert.equal(n('panel-pearls').hidden,true);assert.equal(tabs[1].attrs['aria-selected'],'true');
 selectors.get('[data-type]')[1].fire('click');assert.match(n('design-name').textContent,/necklace/);assert.equal(n('count').textContent,'12 pearls');
 tabs[1].fire('keydown',{key:'ArrowRight'});assert.equal(n('panel-arrange').hidden,false);assert.equal(tabs[2].focused,true);
 n('stage').componentNodes[0].fire('click');assert.equal(n('panel-pearls').hidden,false);assert.match(n('selected-label').textContent,/Ivory round/);
 n('tray').children[1].fire('click');assert.equal(n('count').textContent,'13 pearls');
 n('undo').fire('click');assert.equal(n('count').textContent,'12 pearls');
 n('redo').fire('click');assert.equal(n('count').textContent,'13 pearls');
});
test('scrollable sequence position persists after selecting and editing',()=>{
 const {nodes}=harness(),n=id=>nodes.get(id);n('sequence').scrollLeft=120;n('sequence').children[3].fire('click');assert.equal(n('sequence').scrollLeft,120);assert.match(n('selected-label').textContent,/Rose drop/);n('rotate').fire('click');assert.match(n('selected-label').textContent,/45°/);assert.equal(n('sequence').scrollLeft,120);
});
