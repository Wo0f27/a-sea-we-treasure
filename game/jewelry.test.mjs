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

test('v5 schema 2 saved piece and active edit migrate exactly with fine chain default',()=>{
 let r=sample();const [p,q]=r.state.pearls;
 r=apply(r,{kind:'new'},{kind:'set',field:'type',value:'necklace'},{kind:'add',id:p.id},{kind:'pendant',id:p.id},{kind:'save'},{kind:'edit',id:'piece-1'},{kind:'add',id:q.id});
 const legacy=structuredClone(r);legacy.schemaVersion=2;delete legacy.jewelry.pieces[0].design.baseStyle;delete legacy.jewelry.draft.design.baseStyle;
 assert.deepEqual(validateSave(legacy),r);assert.deepEqual(parseBackup(JSON.stringify({format:'a-sea-we-treasure',save:legacy})),r);
 const broken=structuredClone(legacy);broken.jewelry.draft.design.metal='white';assert.throws(()=>validateSave(broken));
 broken.jewelry.draft.design.metal='gold';broken.jewelry.draft.design.baseStyle='fine';assert.throws(()=>validateSave(broken));
});
test('ring capacity is atomic; changing incompatible types never discards pearls; mounted exports fit',()=>{
 const r=sample(),[p,q]=r.state.pearls;
 const draft=apply(r,{kind:'new'},{kind:'add',id:p.id},{kind:'add',id:q.id});
 assert.throws(()=>apply(draft,{kind:'set',field:'type',value:'ring'}),/Remove extras/);
 assert.equal(draft.jewelry.draft.design.components.length,2);
 const ring=apply(draft,{kind:'remove',id:q.id},{kind:'set',field:'type',value:'ring'},{kind:'set',field:'baseStyle',value:'classic'},{kind:'set',field:'metal',value:'white'},{kind:'set',field:'length',value:60});
 const d=ring.jewelry.draft.design, layout=jewelryLayout(d,r.state.pearls);assert.ok(layout.ok);assert.equal(layout.placed.length,1);assert.equal(layout.path.type,'ring');
 assert.throws(()=>apply(ring,{kind:'add',id:q.id}),/holds at most/);assert.throws(()=>apply(ring,{kind:'pendant',id:p.id}));assert.throws(()=>apply(ring,{kind:'set',field:'baseStyle',value:'rope'}));
 const image=makeExport(d,r.state.pearls);assert.match(image.svg,/ring preview/);assert.match(image.svg,/#b8b6b0/);assert.doesNotMatch(image.svg,/NaN|Infinity/);
 const saved=apply(ring,{kind:'save'});assert.equal(pearlOwnership(saved.jewelry,p.id).status,'assigned');assert.equal(pearlOwnership(saved.jewelry,q.id).status,'available');
});
test('earring pair requires two distinct owned pearls; stud/drop geometry and materials persist',()=>{
 const r=sample(),[p,q,z]=r.state.pearls;
 let draft=apply(r,{kind:'new'},{kind:'set',field:'type',value:'earrings'},{kind:'add',id:p.id});
 assert.throws(()=>apply(draft,{kind:'save'}),/two separate/);assert.throws(()=>apply(draft,{kind:'add',id:p.id}));
 draft=apply(draft,{kind:'add',id:q.id},{kind:'set',field:'baseStyle',value:'drop'},{kind:'set',field:'metal',value:'dark'});
 assert.throws(()=>apply(draft,{kind:'add',id:z.id}),/holds at most/);
 const d=draft.jewelry.draft.design,l=jewelryLayout(d,r.state.pearls);assert.equal(l.mounts.length,2);assert.equal(l.placed.length,2);assert.ok(l.placed[0].x<0&&l.placed[1].x>0);assert.ok(l.placed.every(p=>p.y>0));
 const svg=makeExport(d,r.state.pearls).svg;assert.match(svg,/earrings preview/);assert.match(svg,/#4c505f/);assert.doesNotMatch(svg,/NaN|Infinity/);
 const stud=apply(draft,{kind:'set',field:'baseStyle',value:'stud'});assert.notEqual(makeExport(stud.jewelry.draft.design,r.state.pearls).svg,svg);
 const saved=apply(draft,{kind:'save'});assert.deepEqual(parseBackup(exportBackup(saved)),saved);
 assert.equal(apply(saved,{kind:'delete',id:'piece-1'}).jewelry.pieces.length,0);
});
test('anklet is closed, each strand style renders distinctly and antique finish is supported',()=>{
 const r=sample(),[p,q]=r.state.pearls;
 let draft=apply(r,{kind:'new'},{kind:'set',field:'type',value:'anklet'},{kind:'add',id:p.id},{kind:'add',id:q.id},{kind:'set',field:'metal',value:'antique'});
 const styles=['fine','cable','rope','silk','ribbon'], images=new Set();
 for(const value of styles){draft=apply(draft,{kind:'set',field:'baseStyle',value});const d=draft.jewelry.draft.design,l=jewelryLayout(d,r.state.pearls);assert.ok(l.ok&&l.path.closed&&l.closure);assert.equal(d.length,240);images.add(makeExport(d,r.state.pearls).svg);}
 assert.equal(images.size,styles.length);assert.deepEqual(parseBackup(exportBackup(draft)),draft);
});
