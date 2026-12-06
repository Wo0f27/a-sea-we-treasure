import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLagoon,tapSpot,startDive} from './lagoon.mjs';
import {generateShell,RARITIES} from './pearl-generator.mjs';
import {validateSpec,pearlSvg} from './pearl-renderer.mjs';
import {workshopArt} from './workshop-art.mjs';
import {activeShell,selectNextShell,advanceShell,unopenedCount,trayPage,TRAY_PAGE_SIZE} from './workshop.mjs';
function collect(s,spot){if(spot.phase==='hidden')s=tapSpot(s,spot.key).state;return tapSpot(s,spot.key).state;}
function complete(s){s=selectNextShell(s);const id=s.active;for(const stage of ['closed','cracked','revealed'])s=advanceShell(s,id,stage).state;return s;}
test('seeded outcomes are fixed at collection, matched starter and every shell guarantees pearls',()=>{
 let s=initialLagoon(627);s=collect(s,s.spots[0]);const shell=s.shells[0];
 assert.deepEqual(shell,generateShell(627,1,0));assert.equal(shell.shellType,'cluster');assert.equal(shell.matched,true);assert.equal(shell.rewards.length,3);
 assert.equal(new Set(shell.rewards.map(p=>p.variantKey)).size,1);assert.equal(new Set(shell.rewards.map(p=>p.spec.sizeMm)).size,1);
 assert.equal(new Set(shell.rewards.map(p=>p.id)).size,3);assert.equal(s.pearls.length,0);
 for(const p of shell.rewards)assert.deepEqual(validateSpec(p.spec),p.spec);
 assert.notDeepEqual(generateShell(627,2,1),generateShell(628,2,1));
});
test('state machine guards stale stage, id, and duplicate reward; partial progress persists across dives',()=>{
 let s=initialLagoon(8);s=collect(s,s.spots[0]);s=selectNextShell(s);const id=s.active,rewards=s.shells[0].rewards;
 assert.equal(unopenedCount(s),1);assert.equal(advanceShell(s,'fake','closed').state,s);
 s=advanceShell(s,id,'closed').state;assert.equal(activeShell(s).stage,'cracked');assert.equal(s.pearls.length,0);
 assert.equal(advanceShell(s,id,'closed').state,s);assert.equal(selectNextShell(s),s);
 s=startDive(s);s=collect(s,s.spots[0]);assert.equal(s.active,id);assert.equal(activeShell(s).stage,'cracked');
 s=advanceShell(s,id,'cracked').state;assert.equal(activeShell(s).stage,'revealed');assert.equal(activeShell(s).rewards,rewards);assert.equal(s.pearls.length,0);
 s=advanceShell(s,id,'revealed').state;assert.equal(s.pearls.length,3);assert.equal(unopenedCount(s),1);
 assert.equal(advanceShell(s,id,'revealed').state,s);assert.equal(advanceShell(s,id,'collected').state,s);
 s=selectNextShell(s);assert.notEqual(s.active,id);assert.equal(advanceShell(s,id,'closed').state,s);
});
test('all shell types and rarities occur across a deterministic large sample, with valid attributes',()=>{
 const types=new Set(),rare=new Set();let n=0;
 for(let round=1;round<=200;round++)for(let seed=1;seed<=25;seed++){
  const shell=generateShell(seed,round,3);types.add(shell.shellType);const count=shell.rewards.length;
  assert.ok(count>=1&&count<=6);if(shell.shellType==='standard')assert.equal(count,1);if(shell.shellType==='cluster')assert.ok(count>=2&&count<=5);if(shell.shellType==='treasure')assert.ok(count>=4&&count<=6);
  for(const p of shell.rewards){validateSpec(p.spec);rare.add(p.rarity);assert.equal(p.batchId,shell.id);assert.ok(p.name);n++;}
  if(shell.matched)assert.equal(new Set(shell.rewards.map(p=>p.variantKey+':'+p.spec.sizeMm)).size,1);
 }
 assert.equal(types.size,3);assert.deepEqual([...rare].sort(),[...RARITIES].sort());assert.ok(n>5000);
});
test('all 90 shells across 15 dives open once and tray pages cover all claimed pearls',()=>{
 let s=initialLagoon(421);
 for(let round=1;round<=15;round++){
  for(const spot of s.spots.filter(p=>p.phase!=='ambient'))s=collect(s,spot);
  while(unopenedCount(s))s=complete(s);
  assert.equal(s.shells.length,round*6);assert.equal(s.pearls.length,s.shells.flatMap(x=>x.rewards).length);assert.equal(new Set(s.pearls.map(p=>p.id)).size,s.pearls.length);s=startDive(s);
 }
 const pages=trayPage(s).pages,seen=[];
 for(let i=0;i<pages;i++){const p=trayPage(s,i);assert.ok(p.items.length<=TRAY_PAGE_SIZE);seen.push(...p.items.map(i=>i.id));}
 assert.deepEqual(seen,s.pearls.map(p=>p.id).reverse());assert.equal(trayPage(s,-2).index,0);assert.equal(trayPage(s,Infinity).index,0);assert.equal(trayPage(s,999999).index,pages-1);
});
test('reveal art renders exact shared pearl shapes only when revealed, 1–6 pearls fit in the shell',()=>{
 for(let count=1;count<=6;count++){
  const shell={...generateShell(3,1,0),rewards:Array.from({length:count},(_,i)=>({...generateShell(3,1,0).rewards[i%3],id:'pearl-1-0-'+i}))};
  for(const stage of ['closed','cracked','collected'])assert.doesNotMatch(workshopArt({...shell,stage}),/reveal-pearl-/);
  const art=workshopArt({...shell,stage:'revealed'});
  assert.equal((art.match(/id="reveal-pearl-[^"]+-base"/g)||[]).length,count);
  assert.equal((art.match(/<svg/g)||[]).length,1);
  for(const [,x,y,scale] of art.matchAll(/<g transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)"/g)){const size=Number(scale)*100;assert.ok(Number(x)>=75&&Number(x)+size<=325&&Number(y)>=120&&Number(y)+size<=224);}
  for(const p of shell.rewards){assert.ok(art.includes(pearlSvg(p.spec,'reveal-'+p.id).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')));}
 }
});
