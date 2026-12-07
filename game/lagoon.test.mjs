import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLagoon,newDive,legacyDive,tapSpot,startDive,remainingShells,spotLabel,basketLabel,SPOTS,LAGOON} from './lagoon.mjs';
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
 for(const seed of [0,1,27,4294967295])for(let round=1;round<=100;round++)for(const [w,h] of [[278,280],[333,366],[450,450],[560,500],[728,520],[718,450]]){
  const bw=w<=300?44:Math.max(44,Math.min(w*.16,w<600?72:78));
  const bh=w<=300?44:Math.max(44,Math.min(h*.16,w<600?72:78));
  const centers=newDive(round,seed).map(s=>[s.x*w/100,s.y*h/100]);
  for(const [i,[x,y]] of centers.entries()){
   assert.ok(x-bw/2>=0&&x+bw/2<=w&&y-bh/2>=0&&y+bh/2<=h);
   for(const [a,b] of centers.slice(i+1))assert.ok(Math.abs(x-a)>=bw||Math.abs(y-b)>=bh,'overlap at '+w+'x'+h);
  }
 }
 assert.equal(SPOTS[0].kind,'shell');
});

test('seed and dive number generate repeatable varied layouts without changing spot identities',()=>{
 const positions=spots=>spots.slice(0,6).map(({x,y})=>[x,y]);
 const signatures=new Set();
 for(let round=1;round<=150;round++){
  const a=newDive(round,27),b=newDive(round,27);
  assert.deepEqual(a,b);assert.notDeepEqual(positions(a),positions(legacyDive(round)));
  assert.notDeepEqual(positions(a),positions(newDive(round,28)));
  assert.deepEqual(a.map(({id,kind,slot,key,phase})=>({id,kind,slot,key,phase})),legacyDive(round).map(({id,kind,slot,key,phase})=>({id,kind,slot,key,phase})));
  signatures.add(JSON.stringify(positions(a)));
 }
 assert.equal(signatures.size,150);
 assert.deepEqual(initialLagoon(27).spots,newDive(1,27));
 assert.deepEqual(startDive(initialLagoon(27)).spots,newDive(2,27));
});

test('autonomous swim lanes keep full tap targets separate from pearls and ambient objects',()=>{
 // Bounding boxes include every point of the interpolated CSS swim paths.
 const lanes=[{id:'fish-a',xmin:12,xmax:32,ymin:34,ymax:40},{id:'fish-b',xmin:68,xmax:88,ymin:34,ymax:40}];
 const dims=[[278,280,44,44],[333,366,53.28,58.56],[450,450,72,72],[560,500,78,78],[656,520,78,78],[718,450,72,72]];
 const dives=[legacyDive(1),legacyDive(2)];
 for(const seed of [0,27,4294967295])for(let round=1;round<=100;round++)dives.push(newDive(round,seed));
 for(const spots of dives)for(const [w,h,bw,bh] of dims){
  for(const lane of lanes){
   assert.ok(lane.xmin*w/100>=bw/2&&lane.xmax*w/100+bw/2<=w);
   assert.ok(lane.ymin*h/100>=bh/2&&lane.ymax*h/100+bh/2<=h);
   for(const spot of spots.filter(p=>p.kind!=='fish')){
    const dx=Math.max(lane.xmin-spot.x,spot.x-lane.xmax,0)*w/100;
    const dy=Math.max(lane.ymin-spot.y,spot.y-lane.ymax,0)*h/100;
    assert.ok(dx>=bw||dy>=bh, lane.id+' crosses '+spot.id+' at '+w+'x'+h);
   }
  }
  assert.ok((lanes[1].xmin-lanes[0].xmax)*w/100>=bw);
 }
});

test('marine visitors are presentation-only and have distinct reactions on old and new dives',async()=>{
 const {marineVisitors}=await import('./lagoon.mjs');
 for(const round of [1,2,9]){
  const state={...initialLagoon(42),round,spots:legacyDive(round)};
  const before=JSON.stringify(state);
  const [jelly,crab]=marineVisitors(round);
  for(const [visitor,copy] of [[jelly,/jellyfish.*glows/],[crab,/crab.*waves/]]){
   assert.equal(state.spots.some(s=>s.key===visitor.key),false);
   assert.ok(spotLabel(visitor));assert.match(lagoonIcon(visitor.kind),/<svg/);
   for(let i=0;i<15;i++){
    const result=tapSpot(state,visitor.key);assert.equal(result.state,state);assert.equal(result.kind,'ambient');assert.match(result.message,copy);
   }
   assert.equal(tapSpot(startDive(state),visitor.key).kind,'ignored');
  }
  assert.equal(JSON.stringify(state),before);
  assert.equal(remainingShells(state),6);
 }
});
test('jellyfish hitbox stays clear of fish envelopes and all old and generated dive spots',async()=>{
 const {marineVisitors}=await import('./lagoon.mjs');
 const layouts=[legacyDive(1),legacyDive(2)];
 for(const seed of [0,27,4294967295])for(let round=1;round<=100;round++)layouts.push(newDive(round,seed));
 const dims=[[278,280,44,44],[333,366,53.28,58.56],[450,450,72,72],[560,500,78,78],[656,520,78,78],[718,450,72,72]];
 const [jelly,crab]=marineVisitors(1);
 for(const spots of layouts)for(const [w,h,bw,bh] of dims){
  const x=jelly.x*w/100,y=jelly.y*h/100;
  assert.ok(x-bw/2>=0&&x+bw/2<=w&&y-bh/2>=0&&y+bh/2<=h);
  for(const s of spots.filter(p=>p.kind!=='fish'))assert.ok(Math.abs(jelly.x-s.x)*w/100>=bw||Math.abs(jelly.y-s.y)*h/100>=bh);
  assert.ok((34-jelly.y)*h/100>=bh);
  assert.ok(spots.every(s=>s.y*h/100+bh/2<=h));
  const ledge=w<600?68:84,crabSize=w<600?60:72;
  assert.ok(w>=crabSize&&ledge>=crabSize&&crab.y===50&&crab.x===50);
 }
});

test('four seabed objects react without changing saves, and fit narrow ledges',async()=>{
 const {marineVisitors}=await import('./lagoon.mjs');
 const state=initialLagoon(27);
 const objects=marineVisitors(1).slice(1);
 assert.equal(objects.length,5);
 for(const obj of objects.slice(1)){
  assert.ok(spotLabel(obj));assert.match(lagoonIcon(obj.kind),/<svg/);
  for(let i=0;i<10;i++){const r=tapSpot(state,obj.key);assert.equal(r.state,state);assert.equal(r.kind,'ambient');assert.ok(r.message);}
  assert.equal(tapSpot(startDive(state),obj.key).kind,'ignored');
 }
 for(const w of [278,333,450,560,656,718]){
  const size=Math.max(44,Math.min(w*.16,w<600?60:72));
  for(const [i,o] of objects.entries()){
   assert.ok(o.x*w/100>=size/2&&(100-o.x)*w/100>=size/2);
   for(const other of objects.slice(i+1))assert.ok(Math.abs(o.x-other.x)*w/100>=size);
  }
 }
});

test('occasional visitors rotate every other dive without altering state or rewards',async()=>{
 const {occasionalVisitor}=await import('./lagoon.mjs');
 let state=initialLagoon(42);
 for(let round=1;round<=24;round++){
  const guest=occasionalVisitor(round);
  if(round%2){assert.equal(guest,null);}
  else{
   assert.equal(guest.kind,['turtle','seahorse','school'][(round/2-1)%3]);
   assert.ok(spotLabel(guest));assert.match(lagoonIcon(guest.kind),/<svg/);
   assert.equal(tapSpot(state,guest.key).state,state);
   assert.equal(tapSpot(state,guest.key).kind,'ambient');
   assert.equal(tapSpot(startDive(state),guest.key).kind,'ignored');
   assert.equal(remainingShells(state),6);
  }
  state=startDive(state);
 }
});

test('each diving location has a resident and region-dependent occasional encounters',async()=>{
 const {marineVisitors,occasionalVisitor,diveRegion}=await import('./lagoon.mjs');
 const base=initialLagoon(42);
 for(const [region,kind] of [[LAGOON,'jelly'],['coral-garden','turtle'],['moonlit-grotto','seahorse']]){
  const s=startDive(base,region),resident=marineVisitors(s.round,region)[0];
  assert.equal(diveRegion(s),region);assert.equal(resident.kind,kind);
  assert.equal(tapSpot(s,resident.key).state,s);
  assert.equal(tapSpot(s,resident.key).kind,'ambient');
  assert.equal(tapSpot(s,occasionalVisitor(s.round,region).key).kind,'ambient');
 }
 assert.equal(new Set([LAGOON,'coral-garden','moonlit-grotto'].map(r=>occasionalVisitor(2,r).kind)).size,3);
});
