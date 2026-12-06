import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLagoon,newDive,tapSpot,startDive,remainingShells,spotLabel,basketLabel,SPOTS,LAGOON} from './lagoon.mjs';
import {lagoonIcon} from './lagoon-art.mjs';

test('lagoon contains six collectible spots and five environmental reactions',()=>{
 const s=initialLagoon();
 assert.equal(s.spots.length,11);assert.equal(remainingShells(s),6);
 assert.equal(s.spots.filter(p=>p.phase==='visible').length,3);
 assert.equal(s.spots.filter(p=>p.phase==='hidden').length,3);
 assert.equal(s.spots.filter(p=>p.phase==='ambient').length,5);
 for(const spot of s.spots){assert.ok(spotLabel(spot));assert.match(lagoonIcon(spot.kind),/^<svg/);}
});
test('uncover is not a reward; a second tap collects exactly one closed shell',()=>{
 const s=initialLagoon(),key=s.spots.find(p=>p.kind==='sand').key;
 const first=tapSpot(s,key);assert.equal(first.kind,'uncover');assert.equal(first.state.shells.length,0);
 const second=tapSpot(first.state,key);assert.equal(second.kind,'collect');assert.equal(second.state.shells.length,1);
 const [shell]=second.state.shells;assert.equal(shell.stage,'closed');assert.equal(shell.origin,LAGOON);assert.equal(shell.round,1);assert.equal(shell.slot,1);assert.equal(shell.id,'shell-1-1');assert.ok(shell.rewards.length>=1&&shell.rewards.length<=6);assert.equal(second.state.pearls.length,0);
 assert.equal(remainingShells(second.state),5);assert.equal(tapSpot(second.state,key).kind,'ignored');assert.equal(tapSpot(second.state,key).state,second.state);
 assert.equal(s.spots.find(p=>p.key===key).phase,'hidden');assert.equal(s.shells.length,0);
});
test('fish, bubbles and starfish react without changing the basket or progression',()=>{
 const s=initialLagoon();
 for(const spot of s.spots.filter(p=>p.phase==='ambient')){const r=tapSpot(s,spot.key);assert.equal(r.kind,'ambient');assert.equal(r.state,s);assert.ok(r.message);}
 assert.equal(tapSpot(s,'unknown').kind,'ignored');
});
test('renewable dives preserve shells, reject stale keys and never duplicate rewards',()=>{
 let s=initialLagoon();
 for(let round=1;round<=100;round++){
  for(const spot of s.spots){
   if(spot.phase==='hidden')s=tapSpot(s,spot.key).state;
   if(spot.phase!=='ambient'){s=tapSpot(s,spot.key).state;assert.equal(tapSpot(s,spot.key).kind,'ignored');}
  }
  assert.equal(remainingShells(s),0);
  assert.equal(s.shells.length,round*6);
  assert.equal(new Set(s.shells.map(x=>x.id)).size,round*6);
  const stale=s.spots[0].key,prev=s.shells;
  s=startDive(s);assert.equal(s.round,round+1);assert.equal(s.shells,prev);assert.equal(remainingShells(s),6);
  assert.equal(tapSpot(s,stale).kind,'ignored');
 }
 assert.equal(basketLabel(1),'1 unopened shell');assert.equal(basketLabel(2),'2 unopened shells');
});
test('all targets fit and remain separate in narrow portrait and typical desktop playfields',()=>{
 for(const round of [1,2])for(const [w,h] of [[278,280],[333,366],[560,500],[728,520]]){
  const bw=w<=300?44:Math.max(44,Math.min(w*.16,w<600?72:78));
  const bh=w<=300?44:Math.max(44,Math.min(h*.16,w<600?72:78));
  const centers=newDive(round).map(s=>[s.x*w/100,s.y*h/100]);
  for(const [i,[x,y]] of centers.entries()){
   assert.ok(x-bw/2>=0&&x+bw/2<=w&&y-bh/2>=0&&y+bh/2<=h);
   for(const [a,b] of centers.slice(i+1))assert.ok(Math.abs(x-a)>=bw||Math.abs(y-b)>=bh,'overlap at '+w+'x'+h);
  }
 }
 assert.equal(SPOTS[0].kind,'shell');
});
