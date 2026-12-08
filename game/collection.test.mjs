import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLagoon,tapSpot,startDive,legacyDive,newDive} from './lagoon.mjs';
import {advanceShell,selectNextShell} from './workshop.mjs';
import {createSave,snapshot,validateSave,exportBackup,parseBackup,toggleFavorite,archiveView,discoveries,CATALOG_TOTAL} from './collection.mjs';
import {commitRecord,readRecord,openDatabase,DB_NAME} from './save-store.mjs';
import {fakeDb} from '../prototypes/prl-p04/test-db.mjs';
function collect(s,i=0){const spot=s.spots[i];if(spot.phase==='hidden')s=tapSpot(s,spot.key).state;return tapSpot(s,spot.key).state;}
function stage(s,count=3){s=selectNextShell(s);for(const name of ['closed','cracked','revealed'].slice(0,count))s=advanceShell(s,s.active,name).state;return s;}
function sample(){let s=initialLagoon(27);s=stage(collect(s));s=stage(collect(s,2),2);const r=createSave(s);return {...r,favorites:[s.pearls[0].id]};}
test('production backup round trips exact shell phases, seeded outcomes, favorites, catalog and preferences',()=>{
 const r=sample();r.preferences={version:1,guideDismissed:true,reduceMotion:true};
 const decoded=parseBackup(exportBackup(r));assert.deepEqual(decoded,r);assert.notEqual(decoded,r);
 let s=decoded.state;assert.equal(s.pearls.length,3);assert.equal(s.shells[1].stage,'revealed');s=advanceShell(s,s.active,'revealed').state;
 assert.equal(s.pearls.length,3+decoded.state.shells[1].rewards.length);assert.equal(advanceShell(s,s.active,'revealed').state,s);
 assert.deepEqual(validateSave(snapshot(decoded,s,decoded.favorites,decoded.preferences)).discoveries,discoveries(s));
});
test('reject invalid, foreign, unknown, duplicate, tampered and inconsistent backups before writing',()=>{
 const r=sample(),mutations=[
  x=>x.schemaVersion=999,x=>x.state.seed=-1,x=>x.state.spots[0].phase='visible',x=>x.state.shells[0].rewards[0].spec.sizeMm=99,
  x=>x.state.pearls.push(x.state.pearls[0]),x=>x.state.pearls.pop(),x=>x.state.pearls[0].rarity='legendary',
  x=>x.favorites.push('missing'),x=>x.favorites.push(x.favorites[0]),x=>x.discoveries=[],x=>x.state.active=null,
  x=>x.state.shells.push(x.state.shells[0]),x=>x.preferences.extra=true,x=>x.state.shells[0].slot=6
 ];
 for(const mutate of mutations){const b=structuredClone(r);mutate(b);assert.throws(()=>validateSave(b));}
 assert.throws(()=>parseBackup('not JSON'));assert.throws(()=>parseBackup(JSON.stringify({format:'a-sea-we-treasure-p04',save:r})),/production/);
 assert.throws(()=>parseBackup(' '.repeat(24000001)),/large/);
});
test('catalog groups discovered variants without changing individual specimen ownership; filters, favorites, size sort and pages',()=>{
 let s=initialLagoon(431);
 for(let round=0;round<12;round++){for(let i=0;i<6;i++)s=stage(collect(s,i));s=startDive(s);}
 const r=createSave(s);r.favorites=[s.pearls[0].id,s.pearls[5].id];assert.equal(archiveView(r,{favorite:true}).total,2);
 const rare=archiveView(r,{rarity:'rare'});assert.ok(rare.total>0);assert.ok(rare.items.every(p=>p.rarity==='rare'));
 const shape=archiveView(r,{shape:'round',color:'ivory'});assert.ok(shape.items.every(p=>p.spec.shape==='round'&&p.spec.bodyColor==='ivory'));
 const sorted=archiveView(r,{sort:'size'});assert.ok(sorted.items.every((p,i)=>!i||p.spec.sizeMm<=sorted.items[i-1].spec.sizeMm));
 const cat=archiveView(r,{mode:'catalog'});assert.equal(cat.total,r.discoveries.length);assert.ok(cat.total<=CATALOG_TOTAL);
 const all=[];for(let page=0;page<cat.pages;page++)all.push(...archiveView(r,{mode:'catalog',page}).items);
 assert.equal(all.reduce((n,p)=>n+p.count,0),s.pearls.length);
 const ids=[];for(let page=0;page<archiveView(r).pages;page++)ids.push(...archiveView(r,{page}).items.map(p=>p.id));assert.deepEqual(ids,s.pearls.map(p=>p.id).reverse());
 assert.deepEqual(toggleFavorite(r,s.pearls[0].id),[s.pearls[5].id]);assert.equal(toggleFavorite(r,'fake'),r.favorites);assert.equal(validateSave(r).state.pearls.length,s.pearls.length);
});
test('transaction persists partially opened shell and atomically claims rewards; stale tab cannot duplicate or overwrite',async()=>{
 const db=fakeDb(),r=createSave(initialLagoon(7));let saved=await commitRecord(db,null,r);
 const s=stage(collect(saved.state),2);saved=await commitRecord(db,0,snapshot(saved,s,[],saved.preferences));
 assert.equal((await readRecord(db)).state.shells[0].stage,'revealed');const claimed=advanceShell(s,s.active,'revealed').state;
 const proposed=snapshot(saved,claimed,[],saved.preferences);
 const [a,b]=await Promise.allSettled([commitRecord(db,1,proposed),commitRecord(db,1,proposed)]);
 assert.equal(a.status,'fulfilled');assert.equal(b.status,'rejected');assert.match(b.reason.message,/another tab/);
 assert.equal((await readRecord(db)).state.pearls.length,3);assert.equal((await readRecord(db)).revision,2);
});
test('write failures and invalid restores retain previous records; verified restores and recovery are atomic',async()=>{
 const db=fakeDb(),original=await commitRecord(db,null,sample()),fresh=createSave(initialLagoon(22));
 db.failNext();await assert.rejects(commitRecord(db,0,fresh,{archive:true}),/injected/);
 assert.deepEqual(await readRecord(db),original);assert.equal(await readRecord(db,'before-restore'),null);
 await assert.rejects(commitRecord(db,0,{...fresh,schemaVersion:200},{archive:true}));
 assert.deepEqual(await readRecord(db),original);
 const restored=await commitRecord(db,0,fresh,{archive:true});assert.equal(restored.revision,1);assert.equal(restored.state.pearls.length,0);
 const archived=await readRecord(db,'before-restore');assert.deepEqual(archived,original);
 const recovered=await commitRecord(db,1,archived,{archive:true});assert.deepEqual(recovered.state,original.state);assert.equal(recovered.revision,2);assert.deepEqual(await readRecord(db,'before-restore'),restored);
});
test('production DB name separate from lab, missing or denied factory rejects non-destructively',async()=>{
 assert.equal(DB_NAME,'a-sea-we-treasure-production');await assert.rejects(openDatabase(null),/unavailable/);
 await assert.rejects(openDatabase({open(){throw Error('denied');}}),/denied/);
});

test('v4 migration retains exact specimens, preferences and revision; damaged legacy is rejected',()=>{
 const original=sample(),{jewelry,...legacy}=original;legacy.schemaVersion=1;legacy.revision=22;
 const migrated=validateSave(legacy);assert.equal(migrated.schemaVersion,3);assert.equal(migrated.revision,22);assert.deepEqual(migrated.state,legacy.state);assert.deepEqual(migrated.favorites,legacy.favorites);assert.deepEqual(migrated.jewelry,jewelry);
 legacy.state.pearls[0].spec.sizeMm=99;assert.throws(()=>validateSave(legacy));
});

test('pre-v6.1 in-progress dives retain positions, collection phases and rewards until a new dive',()=>{
 let s=initialLagoon(27);s={...s,spots:legacyDive(1)};
 s=stage(collect(s),2);s=tapSpot(s,s.spots[1].key).state;
 const old=createSave(s),decoded=parseBackup(exportBackup(old));
 assert.deepEqual(decoded,old);assert.equal(decoded.state.spots[1].phase,'visible');
 const newRecord=snapshot(decoded,startDive(decoded.state),[],decoded.preferences);
 assert.deepEqual(validateSave(newRecord),newRecord);
 assert.deepEqual(newRecord.state.spots,newDive(2,27));
 assert.deepEqual(newRecord.state.shells,old.state.shells);
 assert.equal(newRecord.state.active,old.state.active);
});
test('procedural backups accept only the complete seeded or legacy layout, not mixed or tampered coordinates',()=>{
 const fresh=createSave(initialLagoon(27));
 assert.deepEqual(parseBackup(exportBackup(fresh)),fresh);
 for(const mutate of [
  r=>r.state.spots[0].x+=.01,
  r=>r.state.spots[0]={...legacyDive(1)[0]},
  r=>r.state.spots.reverse(),
  r=>r.state.spots[0].phase='collected',
  r=>r.state.spots[1].phase='ambient'
 ]){
  const tampered=structuredClone(fresh);mutate(tampered);assert.throws(()=>validateSave(tampered));
 }
});

test('regional dives preserve legacy rewards and round-trip new location data',()=>{
 const old=sample(), legacy=parseBackup(exportBackup(old));
 assert.equal(legacy.state.version,1);
 const regional=startDive(old.state,'coral-garden');
 const plain=startDive(old.state);
 assert.deepEqual(regional.spots,plain.spots);
 assert.deepEqual(regional.shells,plain.shells);
 assert.deepEqual(regional.pearls,plain.pearls);
 const next=collect(regional), control=collect(plain);
 assert.deepEqual(next.shells,control.shells);
 const record=snapshot(old,next,old.favorites,old.preferences);
 assert.deepEqual(parseBackup(exportBackup(record)),record);
 assert.throws(()=>validateSave({...record,state:{...next,region:'unknown'}}));
 assert.throws(()=>startDive(next,'unknown'));
 assert.equal(startDive(next,'shallow-lagoon').region,'shallow-lagoon');
});


test('fishing rewards use separate slots, preserve dive progress and round-trip backup',async()=>{
 const {catchFishingShell,startDive,tapSpot}=await import('./lagoon.mjs');
 const {advanceShell,selectNextShell}=await import('./workshop.mjs');
 let s=initialLagoon(42);const before=structuredClone(s.spots);
 s=catchFishingShell(s);s=catchFishingShell(s);
 assert.deepEqual(s.spots,before);assert.equal(s.shells[0].origin,'harbor-fishing');assert.deepEqual(s.shells.map(x=>x.slot),[6,7]);
 s=selectNextShell(s);for(const stage of ['closed','cracked','revealed'])s=advanceShell(s,s.active,stage).state;
 assert.ok(s.pearls.length);assert.equal(s.pearls[0].origin,'harbor-fishing');
 s=tapSpot(s,s.spots.find(p=>p.phase==='visible').key).state;
 let r=createSave(s);assert.deepEqual(parseBackup(exportBackup(r)),r);
 const bad=structuredClone(r);bad.state.shells.reverse();assert.throws(()=>validateSave(bad),/fishing sequence/);
 s=startDive(s,'coral-garden');assert.equal(s.version,3);s=catchFishingShell(s);r=createSave(s);assert.deepEqual(parseBackup(exportBackup(r)),r);
});
