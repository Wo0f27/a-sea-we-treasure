import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {readDesign} from './export.mjs';

// Lightweight DOM event/state harness. This is not a browser/layout engine.
function harness(){
 const html=readFileSync(new URL('preview.html',import.meta.url),'utf8');
 const nodes=new Map(),selectors=new Map(),revoked=[],outputs=new Map(),pending=[];let serial=0;
 class El {
  constructor(id=''){this.id=id;this.dataset={};this.attrs={};this.children=[];this.listeners={};this.scrollLeft=0;this.value='';this.src='';this.href='';this.hidden=false;this.disabled=false;this.classList={toggle:(k,v)=>this.attrs[k]=v};}
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k];delete this[k];}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
  focus(){this.focused=true}
  append(e){this.children.push(e)}
  replaceChildren(){this.children=[]}
  set innerHTML(s){this.markup=s;if(this.id==='stage')this.componentNodes=Array.from({length:(s.match(/data-component=/g)||[]).length},()=>new El());}
  get innerHTML(){return this.markup}
  querySelectorAll(q){if(q==='[data-component]')return this.componentNodes??[];if(q==='button')return this.children;return [];}
  fire(type,opts={}){if(type==='click'&&this.disabled)return;const e={target:this,preventDefault(){},...opts};for(const fn of this.listeners[type]??[])fn(e);if(type==='click'&&this.onclick)return this.onclick(e)}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))nodes.set(id,new El(id));
 for(const [group,key,values] of [['types','type',['bracelet','necklace']],['metals','metal',['gold','silver','rose']],['arrangements','arrangement',['spread','cluster']]]){
  const buttons=values.map(v=>{const e=new El();e.dataset[key]=v;return e;});nodes.get(group).children=buttons;selectors.set('[data-'+key+']',buttons);
 }
 const tabs=['pearls','base','arrange','export'].map(v=>{const e=nodes.get('tab-'+v);e.dataset.tab=v;return e;});selectors.set('[data-tab]',tabs);
 nodes.get('background').value='transparent';nodes.get('frame').value='fitted';nodes.get('resolution').value='1600';
 const document={getElementById:id=>nodes.get(id),querySelectorAll:q=>selectors.get(q)??[],createElement:tag=>tag==='canvas'?{getContext:()=>({drawImage(){}}),toBlob(fn,type){fn(new Blob(['test'],{type}))}}:new El()};
 const fakeURL={createObjectURL(b){const url='blob:test-'+(++serial);outputs.set(url,b);return url},revokeObjectURL(u){revoked.push(u);outputs.delete(u)}};
 const Image=class{set src(v){pending.push(this)}};
 const context={document,structuredClone,console,URL:fakeURL,Blob,Image,navigator:{},setTimeout:()=>{}};vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1],context);
 return {nodes,tabs,selectors,outputs,revoked,pending};
}
test('export tab, prepared SVG/PNG, separate design round trip, mobile tab navigation',async()=>{
 const {nodes,tabs,selectors,outputs,pending}=harness(),n=id=>nodes.get(id);
 assert.equal(n('count').textContent,'12 pearls');tabs[2].fire('keydown',{key:'ArrowRight'});assert.equal(tabs[3].focused,true);assert.equal(n('panel-export').hidden,false);
 n('frame').value='square';n('resolution').value='1024';n('background').value='ivory';await n('prepare-svg').fire('click');
 assert.equal(n('export-result').hidden,false);assert.match(n('export-status').textContent,/1024 × 1024/);assert.match(n('download-image').download,/\.svg$/);
 const svg=await outputs.get(n('download-image').href).text();assert.match(svg,/fill="#f6eee4"/);
 n('show-design').fire('click');const json=n('design-input').value;assert.equal(readDesign(json).beads.length,12);
 selectors.get('[data-type]')[1].fire('click');assert.equal(n('export-result').hidden,true);assert.match(n('design-name').textContent,/necklace/);
 const prep=n('prepare-png').fire('click');pending.shift().onload();await prep;assert.match(n('download-image').download,/\.png$/);
 n('design-input').value='invalid';n('load-design').fire('click');assert.match(n('design-status').textContent,/rejected/);assert.match(n('design-name').textContent,/necklace/);
 n('design-input').value=json;n('load-design').fire('click');assert.match(n('design-name').textContent,/bracelet/);n('undo').fire('click');assert.match(n('design-name').textContent,/necklace/);n('redo').fire('click');assert.match(n('design-name').textContent,/bracelet/);
});
test('stale async PNG discarded after an edit; valid image retained on infeasible edit',async()=>{
 const {nodes,pending,revoked,outputs}=harness(),n=id=>nodes.get(id);
 const prep=n('prepare-png').fire('click');n('tray').children[1].fire('click');assert.equal(n('count').textContent,'13 pearls');pending.shift().onload();await prep;assert.equal(n('export-result').hidden,true);assert.equal(outputs.size,0);assert.equal(revoked.length,1);
 await n('prepare-svg').fire('click');const url=n('download-image').href;
 n('length').value=100;n('length').fire('change');assert.match(n('status').textContent,/too short/);assert.equal(n('export-result').hidden,false);assert.equal(n('download-image').href,url);assert.ok(outputs.has(url));
 n('undo').fire('click');assert.equal(n('export-result').hidden,true);assert.equal(outputs.size,0);assert.equal(n('count').textContent,'12 pearls');
});
