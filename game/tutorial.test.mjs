import test from 'node:test';
import assert from 'node:assert/strict';
import {TUTORIALS,GUIDE_NAME,getTutorial,stepAt,mascot} from './tutorial.mjs';
import {ROUTES} from './world.mjs';
test('all five tutorials have editable greetings and meaningful distinct steps',()=>{
 assert.deepEqual(Object.keys(TUTORIALS),ROUTES);assert.equal(GUIDE_NAME,'Pip');
 for(const route of ROUTES){const t=getTutorial(route);assert.ok(t.greeting&&t.title&&t.intro);assert.equal(t.steps.length,4);assert.equal(new Set(t.steps.map(s=>s[0])).size,4);for(const s of t.steps)assert.ok(s.every(x=>typeof x==='string'&&x.length>5));}
 assert.equal(getTutorial('__proto__'),TUTORIALS.harbor);
 assert.equal(stepAt('dock',-1).index,0);assert.equal(stepAt('dock',100).last,true);assert.equal(stepAt('dock',NaN).index,0);
});
test('original mascot is local, inline, decorative and supports wave CSS',()=>{
 const s=mascot();assert.match(s,/^<svg/);assert.match(s,/aria-hidden="true"/);assert.match(s,/class="guide-wave"/);assert.doesNotMatch(s,/https?:|<image\b|<script\b| id="/);
});
