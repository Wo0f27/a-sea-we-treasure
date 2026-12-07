import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLagoon,tapSpot} from './lagoon.mjs';
import {selectNextShell,advanceShell} from './workshop.mjs';
import {createSave,validateSave,exportBackup,parseBackup} from './collection.mjs';
import {changeJewelry,pearlOwnership,jewelryLayout} from './jewelry-model.mjs';
import {makeExport,pngBlob} from './jewelry-export.mjs';
import {commitRecord,readRecord} from './save-store.mjs';
import {fakeDb} from '../prototypes/prl-p04/test-db.mjs';
function sample(){
 let s=initialLagoon(27);s=tapSpot(s,s.spots[0].key).state;s=selectNextShell(s);for(const stage of ['closed','cracked','revealed'])s=advanceShell(s,s.active,stage).state;
 return createSave(s);
}
function apply(r,...actions){for(const a of actions)r={...r,jewelry:changeJewelry(r.jewelry,r.state.pearls,a)};return r;}
test('reserve, assign, edit and cancel without duplicating or altering actual pearls',()=>{
 const base=sample(),[p,q]=base.state.pearls;
 let r=apply(base,{kind:'new'},{kind:'add',id:p.id});
 assert.equal(pearlOwnership(r.jewelry,p.id).status,'reserved');assert.equal(pearlOwnership(r.jewelry,q.id).status,'available');
 r=apply(r,{kind:'save'});const piece=r.jewelry.pieces[0];assert.equal(pearlOwnership(r.jewelry,p.id).status,'assigned');
 let draft=apply(r,{kind:'new'});assert.throws(()=>apply(draft,{kind:'add',id:p.id}),/assigned/);
 draft=apply(r,{kind:'edit',id:piece.id},{kind:'remove',id:p.id},{kind:'add',id:q.id});
 assert.equal(pearlOwnership(draft.jewelry,p.id).status,'assigned');assert.equal(pearlOwnership(draft.jewelry,q.id).status,'reserved');
 assert.deepEqual(apply(draft,{kind:'cancel'}),r);
 const edited=apply(draft,{kind:'save'});assert.equal(pearlOwnership(edited.jewelry,p.id).status,'available');assert.equal(pearlOwnership(edited.jewelry,q.id).status,'assigned');
 const dismantled=apply(edited,{kind:'delete',id:piece.id});assert.equal(dismantled.jewelry.pieces.length,0);assert.deepEqual(dismantled.state,base.state);
});
test('necklace pendant, rotation, order and exact backup; reject unknown or duplicate specimens',()=>{
 const r=sample(),[p,q]=r.state.pearls;
 const draft=apply(r,{kind:'new'},{kind:'set',field:'type',value:'necklace'},{kind:'add',id:p.id},{kind:'add',id:q.id},{kind:'pendant',id:q.id},{kind:'rotate',id:q.id},{kind:'move',id:q.id,direction:-1});
 const d=draft.jewelry.draft.design,l=jewelryLayout(d,r.state.pearls);assert.ok(l.ok);assert.equal(l.attachment.id,q.id);assert.equal(l.attachment.rotation,45);
 assert.deepEqual(parseBackup(exportBackup(draft)),draft);
 assert.throws(()=>apply(draft,{kind:'add',id:'missing'}));assert.throws(()=>apply(draft,{kind:'add',id:q.id}));
 const invalid=structuredClone(draft);invalid.jewelry.draft.design.components[0].pearlId='fake';assert.throws(()=>validateSave(invalid));
 const image=makeExport(d,r.state.pearls,{background:'ivory'});assert.equal(Math.max(image.width,image.height),1600);assert.match(image.svg,/#f6eee4/);assert.doesNotMatch(image.svg,/data-component|#408b82/);
});
test('atomic assignment survives reload and failed commit leaves persisted draft intact',async()=>{
 let r=sample();const p=r.state.pearls[0];r=apply(r,{kind:'new'},{kind:'add',id:p.id});
 const db=fakeDb(),saved=await commitRecord(db,null,r),candidate=apply(saved,{kind:'save'});
 db.failNext();await assert.rejects(commitRecord(db,saved.revision,candidate));assert.deepEqual(await readRecord(db),saved);
 const committed=await commitRecord(db,saved.revision,candidate);assert.deepEqual(await readRecord(db),committed);assert.equal(committed.jewelry.draft,null);
});
