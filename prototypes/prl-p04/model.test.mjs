import test from 'node:test';
import assert from 'node:assert/strict';
import {generateShell,RARITIES} from './generator.mjs';
import {initialState,newDive,tapSpot,startDive,selectShell,advanceShell} from './state.mjs';
import {validateSave,ownership,beginDraft,togglePearl,cancelDraft,saveDraft,deletePiece,exportBackup,parseBackup,nextRevision} from './inventory.mjs';
import {validateSpec} from '../prl-p01/renderer.mjs';
function collected(seed=5){let s=initialState(seed);s=tapSpot(s,s.spots[0].key).state;s=selectShell(s,s.shells[0].id);for(let i=0;i<3;i++)s=advanceShell(s,s.active).state;return validateSave(s);}
test('seeded outcomes reproducible, compatible and starter matched',()=>{
 const starter=generateShell(5,1,0);assert.equal(starter.rewards.length,3);assert.ok(starter.matched);assert.equal(new Set(starter.rewards.map(p=>p.variantKey)).size,1);
 assert.deepEqual(generateShell(123,9,4),generateShell(123,9,4));assert.notDeepEqual(generateShell(123,9,4),generateShell(124,9,4));
 const types={},rarities={};let n=0;
 for(let i=2;i<1002;i++)for(let j=0;j<6;j++){
  const sh=generateShell(123,i,j);types[sh.shellType]=(types[sh.shellType]||0)+1;
  assert.ok(sh.rewards.length>0&&sh.rewards.length<=6);
  for(const p of sh.rewards){validateSpec(p.spec);assert.ok(RARITIES.includes(p.rarity));rarities[p.rarity]=(rarities[p.rarity]||0)+1;n++;}
 }
 for(const [type,expected] of Object.entries({standard:.65,cluster:.3,treasure:.05}))assert.ok(Math.abs(types[type]/6000-expected)<.035);
 for(const [rarity,expected] of Object.entries({common:.45,uncommon:.3,rare:.17,exceptional:.07,legendary:.01}))assert.ok(Math.abs(rarities[rarity]/n-expected)<.035);
 console.log('6000 generated shells:',types,'pearl rarities:',rarities);
});
test('reload at each step preserves exact outcome and reward is idempotent',()=>{
 let s=initialState(42);const key=s.spots[0].key;
 s=tapSpot(s,key).state;s=selectShell(s,s.shells[0].id);const rewards=s.shells[0].rewards;
 for(let i=0;i<3;i++){s=advanceShell(s,s.active).state;s=parseBackup(exportBackup(s));assert.deepEqual(s.shells[0].rewards,rewards);assert.equal(s.pearls.length,i===2?3:0);}
 assert.equal(advanceShell(s,s.active).state,s);assert.equal(tapSpot(s,key).state,s);
 s=startDive(s);assert.equal(validateSave(s).pearls.length,3);
});
test('matched set and new discoveries stay owned across 15 complete dives',()=>{
 let s=initialState(2718),total=0;
 for(let dive=1;dive<=15;dive++){
  for(const spot of s.spots.filter(x=>x.shell)){
   if(spot.phase==='hidden')s=tapSpot(s,spot.key).state;
   s=tapSpot(s,spot.key).state;s=selectShell(s,spot.shell.id);
   for(let k=0;k<3;k++)s=advanceShell(s,s.active).state;
   total+=spot.shell.rewards.length;
  }
  s=parseBackup(exportBackup(s));assert.equal(s.pearls.length,total);s=startDive(s);
 }
 assert.equal(new Set(s.pearls.map(p=>p.id)).size,total);
});
test('ownership reservation, cancel, save, edit, and return are reversible',()=>{
 let s=collected(),[a,b,c]=s.pearls.map(p=>p.id);
 s=beginDraft(s);s=togglePearl(s,a);assert.equal(ownership(s,a),'reserved');
 s=cancelDraft(s);assert.equal(ownership(s,a),'available');
 s=saveDraft(togglePearl(beginDraft(s),a));assert.equal(ownership(s,a),'assigned');
 s=beginDraft(s);assert.throws(()=>togglePearl(s,a),/another piece/);
 s=togglePearl(s,b);s=saveDraft(s);assert.equal(s.pieces.length,2);
 s=beginDraft(s,'piece-1');s=togglePearl(s,a);s=togglePearl(s,c);s=cancelDraft(s);assert.equal(ownership(s,a),'assigned');assert.equal(ownership(s,c),'available');
 s=beginDraft(s,'piece-1');s=togglePearl(s,a);s=togglePearl(s,c);s=saveDraft(s);assert.equal(ownership(s,a),'available');assert.equal(ownership(s,c),'assigned');
 s=deletePiece(s,'piece-1');assert.equal(ownership(s,c),'available');assert.equal(validateSave(s).pearls.length,3);
});
test('malformed or modified backup rejected without touching current data',()=>{
 const s=collected();const mutations=[
  t=>t.schemaVersion=99,t=>t.pearls.push(t.pearls[0]),t=>t.pearls.pop(),t=>t.pearls[0].spec.sizeMm=18,t=>t.shells[0].rewards[0].spec.sizeMm=18,t=>t.spots[0].phase='visible',t=>t.discoveries=[],t=>{t.pieceSeq=2;t.pieces=[{id:'piece-1',ids:[t.pearls[0].id]},{id:'piece-2',ids:[t.pearls[0].id]}]}];
 for(const mutate of mutations){const t=structuredClone(s);mutate(t);assert.throws(()=>validateSave(t));}
 assert.throws(()=>parseBackup('oops'));assert.throws(()=>parseBackup('{}'));assert.deepEqual(parseBackup(exportBackup(s)),s);
 const reordered=JSON.parse(exportBackup(s));reordered.save.pearls[0]=Object.fromEntries(Object.entries(reordered.save.pearls[0]).reverse());assert.deepEqual(parseBackup(JSON.stringify(reordered)).pearls[0],s.pearls[0]);
});
test('explicit migration fixture preserves discovered specimens; unknown version fails',()=>{
 const s=collected();const legacy=Object.fromEntries(['seed','round','spots','shells','pearls','active'].map(k=>[k,s[k]]));legacy.schemaVersion=0;
 const migrated=validateSave(legacy);assert.deepEqual(migrated,s);assert.throws(()=>validateSave({...legacy,pieces:[]}));
 assert.equal(nextRevision(s,s).revision,1);
});
