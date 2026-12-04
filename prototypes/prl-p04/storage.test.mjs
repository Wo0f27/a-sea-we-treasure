import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,tapSpot} from './state.mjs';
import {commitRecord,readRecord} from './storage.mjs';
import {fakeDb} from './test-db.mjs';
test('transaction writes reward and revision together, stale tabs rejected',async()=>{
 const db=fakeDb();const base=await commitRecord(db,null,initialState(1));
 const proposed=tapSpot(base,base.spots[0].key).state;
 const [first,second]=await Promise.allSettled([commitRecord(db,0,proposed),commitRecord(db,0,proposed)]);
 assert.equal(first.status,'fulfilled');assert.equal(second.status,'rejected');assert.match(second.reason.message,/another tab/);
 assert.equal((await readRecord(db)).shells.length,1);assert.equal((await readRecord(db)).revision,1);
});
test('failed write or invalid restore keeps current save and archive untouched',async()=>{
 const db=fakeDb();let s=await commitRecord(db,null,initialState(7));
 const proposal=tapSpot(s,s.spots[0].key).state;db.failNext();await assert.rejects(commitRecord(db,0,proposal),/injected/);assert.deepEqual(await readRecord(db),s);
 s=await commitRecord(db,0,proposal);const fresh=initialState(22);db.failNext();await assert.rejects(commitRecord(db,1,fresh,{archive:true}));assert.deepEqual(await readRecord(db),s);assert.equal(await readRecord(db,'before-restore'),null);
 await assert.rejects(commitRecord(db,1,{...fresh,round:-1},{archive:true}));assert.deepEqual(await readRecord(db),s);
 const restored=await commitRecord(db,1,fresh,{archive:true});assert.equal(restored.seed,22);assert.equal(restored.revision,2);assert.deepEqual(await readRecord(db,'before-restore'),s);
 const recovered=await commitRecord(db,2,s,{archive:true});assert.equal(recovered.shells.length,1);assert.equal(recovered.revision,3);assert.deepEqual(await readRecord(db,'before-restore'),restored);
});
