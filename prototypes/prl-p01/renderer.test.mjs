import test from 'node:test';
import assert from 'node:assert/strict';
import {COLORS,OVERTONES,SHAPES,SURFACES,DEFAULT} from './catalog.mjs';
import {pearlSvg,geometry,validateSpec} from './renderer.mjs';
test('all 4,480 attribute combinations render valid-shaped standalone SVG strings',()=>{
 let count=0;
 for(const bodyColor of Object.keys(COLORS))for(const overtone of Object.keys(OVERTONES))for(const shape of Object.keys(SHAPES))for(const surface of Object.keys(SURFACES)){
  const s={...DEFAULT,bodyColor,overtone,shape,surface};
  const svg=pearlSvg(s,'test');
  assert.ok(svg.startsWith('<svg')&&svg.endsWith('</svg>'));assert.ok(!/NaN|undefined|Infinity/.test(svg));
  assert.ok(svg.includes('id="test-base"'));assert.ok(svg.includes('url(#test-base)'));count++;
 }
 assert.equal(count,4480);
});
test('deterministic rendering across copies; different seeds alter appearance',()=>{
 for(const shape of Object.keys(SHAPES)){
  const s={...DEFAULT,shape,surface:'organic'};
  assert.equal(pearlSvg(s,'same'),pearlSvg({...s},'same'));
  assert.notEqual(pearlSvg(s,'same'),pearlSvg({...s,visualSeed:12},'same'));
 }
});
test('instance ID scopes references without altering visual shape',()=>{
 let a=pearlSvg(DEFAULT,'hero'),b=pearlSvg(DEFAULT,'sample');
 assert.equal(a.replaceAll('hero-','instance-'),b.replaceAll('sample-','instance-'));
});
test('dimensions remain inside measurement bounds for all shapes and edge sizes',()=>{
 for(const shape of Object.keys(SHAPES))for(const sizeMm of [2,7.4,18]){
  const g=geometry({...DEFAULT,shape,sizeMm});
  assert.ok(g.widthMm>0&&g.heightMm>0);assert.equal(Math.max(g.widthMm,g.heightMm),sizeMm);
 }
});
test('invalid inputs reject safely, including malformed IDs',()=>{
 for(const patch of [{shape:'bad'},{bodyColor:'<svg>'},{surface:'bad'},{overtone:'bad'},{sizeMm:0},{sizeMm:19},{sizeMm:NaN},{luster:-1},{luster:1.1},{visualSeed:-1},{visualSeed:2.2},{visualSeed:4294967296}]){
  assert.throws(()=>validateSpec({...DEFAULT,...patch}));
 }
 assert.throws(()=>pearlSvg(DEFAULT,'<bad>')); assert.throws(()=>pearlSvg(null));
});
