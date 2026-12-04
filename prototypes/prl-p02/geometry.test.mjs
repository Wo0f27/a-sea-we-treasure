import test from 'node:test';
import assert from 'node:assert/strict';
import {makePath,layoutJewelry,collisions,radius} from './geometry.mjs';
import {SAMPLES} from './catalog.mjs';
import {jewelrySvg} from './render.mjs';
const specimens=(n,offset=0)=>Array.from({length:n},(_,i)=>({id:'p'+i,spec:{...SAMPLES[(i+offset)%SAMPLES.length].spec},rotation:(i*45)%360}));
const settings={type:'bracelet',length:180,gap:1,arrangement:'spread',beads:specimens(12)};
test('path is length calibrated, closed bracelet and open necklace midpoint at bottom',()=>{
 for(const type of ['bracelet','necklace']){
  const p=makePath(type,180);
  let l=0;for(let i=1;i<p.points.length;i++)l+=Math.hypot(p.points[i].x-p.points[i-1].x,p.points[i].y-p.points[i-1].y);
  assert.ok(Math.abs(l-180)<1e-8);
  const start=p.at(0),end=p.at(180),mid=p.at(90);
  assert.ok(mid.y>start.y&&mid.y>end.y);
  assert.equal(Math.hypot(start.x-end.x,start.y-end.y)<1e-7,type==='bracelet');
 }
});
test('mixed size, shape and rotation: all accepted layouts clear every pair including closed seam',()=>{
 let accepted=0,rejected=0;
 for(const type of ['bracelet','necklace'])for(const length of [100,140,180,250,350,480])for(const gap of [0,.5,1,3,5])for(const arrangement of ['spread','cluster'])for(const n of [0,1,4,8,12,20,30]){
 const d={type,length,gap,arrangement,beads:specimens(n)},result=layoutJewelry(d);
 if(!result.ok){rejected++;continue;}
 accepted++;assert.equal(result.placed.length,n);assert.deepEqual(collisions(result.placed,gap),[]);
 assert.deepEqual(result.placed.map(p=>p.id),d.beads.map(p=>p.id));
 assert.equal(JSON.stringify(d.beads),JSON.stringify(specimens(n)));
 if(n>1)assert.ok(result.placed.every((b,i)=>!i||b.s>result.placed[i-1].s));
 }assert.ok(accepted>0&&rejected>0);console.log('Layout matrix: '+accepted+' accepted, '+rejected+' safely rejected');
});
test('rejects overfull base without mutating requested specimens',()=>{
 const beads=specimens(30),before=JSON.stringify(beads);
 assert.equal(layoutJewelry({type:'bracelet',length:100,gap:5,beads}).ok,false);
 assert.equal(JSON.stringify(beads),before);
});
test('pendant stays anchored below all pearls, and never overlaps a strand specimen',()=>{
 for(const type of ['bracelet','necklace'])for(const arrangement of ['spread','cluster']){
  const pendant={id:'pendant',spec:SAMPLES[1].spec},r=layoutJewelry({...settings,type,length:type==='bracelet'?180:300,arrangement,pendant});
  assert.ok(r.ok);assert.equal(r.attachment.anchor.x,r.path.at(r.path.length/2).x);assert.ok(r.attachment.y>r.attachment.anchor.y);
  assert.deepEqual(collisions([...r.placed,r.attachment],1),[]);
 }
});
test('invalid inputs and duplicate IDs reject',()=>{
 assert.throws(()=>layoutJewelry({...settings,beads:[settings.beads[0],settings.beads[0]]}));
 assert.throws(()=>makePath('ring',100));assert.throws(()=>layoutJewelry({...settings,gap:-1}));assert.throws(()=>radius({...SAMPLES[0].spec,sizeMm:-3}));
});
test('render is self-contained, unique gradient IDs, valid bounds and deterministic',()=>{
 const r=layoutJewelry({...settings,pendant:{id:'pendant',spec:SAMPLES[1].spec}});assert.ok(r.ok);
 const svg=jewelrySvg(r,'gold','p0');
 assert.equal(svg,jewelrySvg(r,'gold','p0'));
 const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 assert.ok(!/NaN|undefined|Infinity/.test(svg));assert.equal((svg.match(/data-component=/g)||[]).length,13);
 assert.ok(svg.includes('viewBox='));
});
