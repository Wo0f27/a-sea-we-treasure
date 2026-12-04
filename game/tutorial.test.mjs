import test from 'node:test';
import assert from 'node:assert/strict';
import {TUTORIALS,GUIDE_NAME,getTutorial,stepAt,mascot,syncSticker,GOMA_GIF,GOMA_SOURCE} from './tutorial.mjs';
import {ROUTES} from './world.mjs';
test('all five tutorials have editable greetings and meaningful distinct steps',()=>{
 assert.deepEqual(Object.keys(TUTORIALS),ROUTES);assert.equal(GUIDE_NAME,'Goma');
 for(const route of ROUTES){const t=getTutorial(route);assert.ok(t.greeting&&t.title&&t.intro);assert.equal(t.steps.length,4);assert.equal(new Set(t.steps.map(s=>s[0])).size,4);for(const s of t.steps)assert.ok(s.every(x=>typeof x==='string'&&x.length>5));}
 assert.equal(getTutorial('__proto__'),TUTORIALS.harbor);
 assert.equal(stepAt('dock',-1).index,0);assert.equal(stepAt('dock',100).last,true);assert.equal(stepAt('dock',NaN).index,0);
});
test('Goma references the published sticker safely; no src until motion permits it',()=>{
 const s=mascot();assert.match(s,/data-guide-gif/);assert.match(s,/referrerpolicy="no-referrer"/);assert.doesNotMatch(s,/ src=|<svg|<script/);
 assert.match(GOMA_GIF,/^https:\/\/media\.tenor\.com\//);assert.match(GOMA_SOURCE,/26865012$/);
});
test('GIF loads, fails safely, and motion preference stops future image requests',()=>{
 const attrs={},listeners={},fallback={hidden:false},img={hidden:true,dataset:{},parentElement:{querySelector:()=>fallback},setAttribute(k,v){attrs[k]=v;},getAttribute:k=>attrs[k],removeAttribute(k){delete attrs[k];},addEventListener(k,fn){listeners[k]=fn;}};
 syncSticker(img,false);assert.equal(attrs.src,undefined);assert.equal(img.hidden,true);
 syncSticker(img,true);assert.equal(attrs.src,GOMA_GIF);assert.equal(img.hidden,true);listeners.load();assert.equal(img.hidden,false);assert.equal(fallback.hidden,true);
 syncSticker(img,false);assert.equal(attrs.src,undefined);assert.equal(img.hidden,true);assert.equal(fallback.hidden,false);listeners.load();assert.equal(img.hidden,true);
 syncSticker(img,true);listeners.error();assert.equal(img.hidden,true);assert.equal(fallback.hidden,false);assert.equal(img.dataset.state,'failed');syncSticker(img,true);assert.equal(img.dataset.state,'failed');
});
