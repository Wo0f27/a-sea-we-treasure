import test from 'node:test';
import assert from 'node:assert/strict';
import {SAMPLES,DEFAULT_DESIGN} from '../prl-p02/catalog.mjs';
import {jewelrySvg} from '../prl-p02/render.mjs';
import {calculate,validateDesign,designJSON,readDesign,makeExport,svgBlob,pngBlob} from './export.mjs';
const sample=(i,index)=>({id:'pearl-'+(index+1),name:SAMPLES[i].name,spec:{...SAMPLES[i].spec},rotation:index%2?45:0});
const design=(type='bracelet')=>({...DEFAULT_DESIGN,type,length:type==='bracelet'?180:300,beads:[0,2,0,1,0,3,4,3,0,1,0,2].map(sample)});
test('export uses same composition without selection outline or dependencies',()=>{
 const d=design();const source=jewelrySvg(calculate(d),d.metal,null),image=makeExport(d);
 const normal=image.svg.replace(/ width="\d+" height="\d+" preserveAspectRatio="xMidYMid meet"/,'');
 assert.equal(normal,source.replace(/ data-component="\d+"/g,''));
 assert.doesNotMatch(image.svg,/stroke-dasharray="1.5 1.1"|<image\b|<script\b|href="https?:/);
 assert.match(image.svg,/xmlns="http:\/\/www.w3.org\/2000\/svg"/);
 const ids=[...image.svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 assert.equal(Math.max(image.width,image.height),1600);assert.equal(svgBlob(image).type,'image/svg+xml;charset=utf-8');
});
test('fitted and square export with both backgrounds preserve model and dimensions',()=>{
 for(const type of ['bracelet','necklace'])for(const pendant of [true,false])for(const background of ['transparent','ivory','white'])for(const frame of ['fitted','square'])for(const resolution of [1024,1600,2048]){
  const d={...design(type),pendant},before=structuredClone(d),image=makeExport(d,{background,frame,resolution});
  assert.equal(Math.max(image.width,image.height),resolution);if(frame==='square')assert.equal(image.width,image.height);
  assert.match(image.svg,new RegExp('width="'+image.width+'" height="'+image.height+'"'));
  if(background==='ivory')assert.ok(image.svg.includes('fill="#f6eee4"'));if(background==='white')assert.ok(image.svg.includes('fill="#ffffff"'));
  assert.deepEqual(d,before);
 }
});
test('editable JSON round-trip preserves every specimen and rejects corrupt or infeasible input',()=>{
 const d={...design('necklace'),pendant:true,gap:1.5,metal:'rose'};assert.deepEqual(readDesign(designJSON(d)),d);
 for(const mutation of [x=>x.metal='__proto__',x=>x.beads[0].spec.bodyColor='bad',x=>x.beads[0].rotation=9,x=>x.beads[1].id=x.beads[0].id,x=>x.beads[0].spec.sizeMm=100,x=>{x.length=100;x.gap=5; x.beads=x.beads.map(b=>({...b,spec:{...b.spec,sizeMm:18}}));},x=>x.extra=true]){
  const x=structuredClone(d);mutation(x);assert.throws(()=>validateDesign(x));
 }
 assert.throws(()=>readDesign('{"version":2}'));assert.throws(()=>makeExport(d,{resolution:100000}));
 assert.deepEqual(d,readDesign(designJSON(d)));
});
function pngEnvironment({failDecode=false,failEncode=false,failContext=false}={}){
 const revoked=[],draws=[],canvas={width:0,height:0,getContext:()=>failContext?null:{drawImage(...args){draws.push(args.slice(1));}},toBlob(fn,type){fn(failEncode?null:new Blob(['fixture'],{type}));}};
 const env={URL:{createObjectURL:()=> 'blob:fixture',revokeObjectURL:u=>revoked.push(u)},Image:class{set src(_){queueMicrotask(()=>failDecode?this.onerror():this.onload());}},document:{createElement:()=>canvas}};
 return {env,canvas,revoked,draws};
}
test('PNG adapter draws exact pixel dimensions, handles failure and cleans resources',async()=>{
 const image=makeExport(design(),{resolution:2048,frame:'square'});let f=pngEnvironment();
 const b=await pngBlob(image,f.env);assert.equal(b.type,'image/png');assert.deepEqual(f.draws,[[0,0,2048,2048]]);assert.deepEqual(f.revoked,['blob:fixture']);assert.equal(f.canvas.width,0);
 for(const options of [{failDecode:true},{failEncode:true},{failContext:true}]){f=pngEnvironment(options);await assert.rejects(pngBlob(image,f.env));assert.deepEqual(f.revoked,['blob:fixture']);}
});
