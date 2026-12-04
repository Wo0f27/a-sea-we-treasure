import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,tapSpot,startDive,selectShell,activeShell,nextShell,advanceShell} from './state.mjs';
import {workshopArt} from './art.mjs';
const collect=(s,key)=>{const first=tapSpot(s,key);return first.kind==='uncover'?tapSpot(first.state,key).state:first.state;};
test('visible oyster collected once; hidden spot needs reveal and then collection',()=>{
 let s=initialState();const visible=s.spots.find(x=>x.phase==='visible'),hidden=s.spots.find(x=>x.phase==='hidden');
 s=tapSpot(s,visible.key).state;assert.equal(s.shells.length,1);assert.equal(tapSpot(s,visible.key).state,s);
 const uncovered=tapSpot(s,hidden.key);assert.equal(uncovered.kind,'uncover');assert.equal(uncovered.state.shells.length,1);
 s=tapSpot(uncovered.state,hidden.key).state;assert.equal(s.shells.length,2);assert.equal(tapSpot(s,hidden.key).state,s);
});
test('ambient interactions do not create or consume resources',()=>{
 const s=initialState();for(const spot of s.spots.filter(x=>x.phase==='ambient')){const r=tapSpot(s,spot.key);assert.equal(r.kind,'ambient');assert.equal(r.state,s);}
});
test('shell sequence gives no rewards before collect and gives each pearl exactly once',()=>{
 let s=initialState();const sand=s.spots.find(x=>x.id==='sand-a');s=collect(s,sand.key);const shell=s.shells[0];assert.equal(shell.rewards.length,3);
 s=selectShell(s,shell.id);for(const expected of ['cracked','revealed','collected']){s=advanceShell(s,shell.id).state;assert.equal(activeShell(s).stage,expected);assert.equal(s.pearls.length,expected==='collected'?3:0);}
 assert.equal(advanceShell(s,shell.id).state,s);assert.equal(nextShell(s),null);assert.equal(new Set(s.pearls.map(p=>p.id)).size,3);
});
test('switching locations and new dives keep collected shells and reward identities',()=>{
 let s=initialState();s=collect(s,s.spots[0].key);const old=s.shells[0];s=selectShell(s,old.id);s=advanceShell(s,old.id).state;const oldKey=s.spots[0].key;
 s=startDive(s);assert.equal(s.shells[0].stage,'cracked');assert.equal(s.active,old.id);assert.equal(tapSpot(s,oldKey).kind,'ignored');
 s=collect(s,s.spots[0].key);assert.equal(s.shells.length,2);assert.notEqual(s.shells[0].id,s.shells[1].id);assert.notEqual(s.shells[0].rewards[0].id,s.shells[1].rewards[0].id);
});
test('all six collectable spots in 20 dives can be opened without duplication or loss',()=>{
 let s=initialState(),total=0;
 for(let round=1;round<=20;round++){
  assert.equal(s.round,round);for(const spot of s.spots.filter(x=>x.shell))s=collect(s,spot.key);
  for(let shell=nextShell(s);shell;shell=nextShell(s)){total+=shell.rewards.length;s=selectShell(s,shell.id);for(let i=0;i<3;i++)s=advanceShell(s,shell.id).state;}
  assert.equal(s.pearls.length,total);if(round<20)s=startDive(s);
 }
 assert.equal(s.shells.length,120);assert.equal(s.pearls.length,180);assert.equal(new Set(s.pearls.map(p=>p.id)).size,180);
});
test('shell reveal SVG reuses P01 for all rewards and collection hides revealed specimens',()=>{
 let s=initialState();s=collect(s,s.spots.find(x=>x.id==='sand-a').key);s=selectShell(s,s.shells[0].id);
 s=advanceShell(s,s.active).state;s=advanceShell(s,s.active).state;let svg=workshopArt(activeShell(s));
 assert.equal((svg.match(/id="reveal-[0-9]+-base"/g)||[]).length,3);assert.ok(!/NaN|undefined/.test(svg));s=advanceShell(s,s.active).state;assert.ok(!workshopArt(activeShell(s)).includes('reveal-0-base'));
});
