import {layoutJewelry} from './jewelry-geometry.mjs?v=5.0.0';
export const MATERIALS={gold:['Yellow gold','#bc995d','#fff1b8','#8a6a37'],silver:['Silver','#a9b8c2','#f6f8fa','#75838e'],rose:['Rose gold','#c48e82','#ffe1d5','#8b625a']};
export const emptyJewelry=()=>({pieceSeq:0,pieces:[],draft:null});
const jewelCheck=(ok,msg)=>{if(!ok)throw Error(msg);};
const jewelKeys=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
export const freshDesign=()=>({name:'My little treasure',type:'bracelet',metal:'gold',length:180,gap:1,arrangement:'spread',components:[]});
export function jewelryLayout(design,pearls){
 const map=new Map(pearls.map(p=>[p.id,p]));
 const beads=design.components.map(c=>({id:c.pearlId,spec:map.get(c.pearlId).spec,rotation:c.rotation}));
 const pendantIndex=design.components.findIndex(c=>c.attachment==='pendant');
 const pendant=pendantIndex===-1?null:beads.splice(pendantIndex,1)[0];
 return layoutJewelry({...design,beads,pendant});
}
function checkDesign(d,pearls,allowEmpty){
 jewelCheck(jewelKeys(d,['name','type','metal','length','gap','arrangement','components']),'Invalid design fields.');
 jewelCheck(typeof d.name==='string'&&d.name.trim().length>0&&d.name.length<=64&&!/[\x00-\x1f\x7f]/.test(d.name),'Name must be 1–64 characters.');
 jewelCheck(['bracelet','necklace'].includes(d.type)&&Object.hasOwn(MATERIALS,d.metal)&&['spread','cluster'].includes(d.arrangement),'Invalid jewelry base.');
 jewelCheck(Number.isInteger(d.length)&&d.length>=100&&d.length<=600&&d.length%5===0&&Number.isInteger(d.gap*4)&&d.gap>=0&&d.gap<=8,'Invalid length or spacing.');
 jewelCheck(Array.isArray(d.components)&&d.components.length<=80&&(allowEmpty||d.components.length>0),'Add a pearl before saving.');
 const ids=new Set(),known=new Set(pearls.map(p=>p.id));let pendants=0;
 for(const c of d.components){
  jewelCheck(jewelKeys(c,['pearlId','rotation','attachment'])&&known.has(c.pearlId)&&!ids.has(c.pearlId)&&Number.isInteger(c.rotation)&&c.rotation>=0&&c.rotation<360&&c.rotation%45===0&&['strand','pendant'].includes(c.attachment),'Unknown, duplicate or invalid pearl component.');
  ids.add(c.pearlId);if(c.attachment==='pendant')pendants++;
 }
 jewelCheck(pendants<=1&&(d.type==='necklace'||!pendants),'Only necklaces can have one pendant.');
 const layout=jewelryLayout(d,pearls);jewelCheck(layout.ok,layout.reason);
}
export function validateJewelry(j,pearls){
 jewelCheck(jewelKeys(j,['pieceSeq','pieces','draft'])&&Number.isSafeInteger(j.pieceSeq)&&j.pieceSeq>=0&&Array.isArray(j.pieces)&&j.pieces.length<=pearls.length,'Invalid jewelry collection.');
 const assigned=new Map(),pieces=new Set();
 for(const p of j.pieces){
  jewelCheck(jewelKeys(p,['id','design'])&&typeof p.id==='string'&&/^piece-[1-9]\d*$/.test(p.id)&&Number(p.id.slice(6))<=j.pieceSeq&&!pieces.has(p.id),'Invalid saved piece.');
  pieces.add(p.id);checkDesign(p.design,pearls,false);
  for(const c of p.design.components){jewelCheck(!assigned.has(c.pearlId),'Pearl already assigned to another piece.');assigned.set(c.pearlId,p.id);}
 }
 if(j.draft!==null){
  const d=j.draft;jewelCheck(jewelKeys(d,['pieceId','design'])&&(d.pieceId===null||pieces.has(d.pieceId)),'Invalid draft.');
  checkDesign(d.design,pearls,true);
  for(const c of d.design.components)jewelCheck(!assigned.has(c.pearlId)||assigned.get(c.pearlId)===d.pieceId,'Pearl already assigned to another piece.');
 }
 return j;
}
export function pearlOwnership(j,id){
 const piece=j.pieces.find(p=>p.design.components.some(c=>c.pearlId===id));
 if(piece)return {status:'assigned',pieceId:piece.id,name:piece.design.name};
 if(j.draft?.design.components.some(c=>c.pearlId===id))return {status:'reserved'};
 return {status:'available'};
}
export function changeJewelry(j,pearls,action){
 const n=structuredClone(j),a=action;
 if(a.kind==='new'||a.kind==='edit'){
  jewelCheck(!n.draft,'Save or cancel your current draft first.');
  const p=a.kind==='edit'?n.pieces.find(p=>p.id===a.id):null;
  jewelCheck(a.kind==='new'||p,'Piece not found.');
  n.draft={pieceId:p?.id??null,design:p?structuredClone(p.design):freshDesign()};
 }else if(a.kind==='delete'){
  jewelCheck(!n.draft||n.draft.pieceId!==a.id,'Cancel the edit before dismantling this piece.');
  n.pieces=n.pieces.filter(p=>p.id!==a.id);
 }else{
  jewelCheck(n.draft,'Start a design first.');const d=n.draft.design, cs=d.components,i=cs.findIndex(c=>c.pearlId===a.id);
  if(a.kind==='cancel')n.draft=null;
  else if(a.kind==='save'){
   checkDesign(d,pearls,false);
   if(n.draft.pieceId){n.pieces=n.pieces.map(p=>p.id===n.draft.pieceId?{id:p.id,design:d}:p);}
   else {jewelCheck(n.pieceSeq<Number.MAX_SAFE_INTEGER,'Too many pieces.');n.pieces.push({id:'piece-'+(++n.pieceSeq),design:d});}
   n.draft=null;
  }else if(a.kind==='add'){jewelCheck(i<0,'This pearl is already in the draft.');cs.push({pearlId:a.id,rotation:0,attachment:'strand'});}
  else if(a.kind==='set'){
   jewelCheck(['name','type','metal','length','gap','arrangement'].includes(a.field),'Unknown setting.');
   if(a.field==='type'&&a.value!==d.type){d.length=a.value==='bracelet'?180:420;for(const c of cs)c.attachment='strand';}
   d[a.field]=a.value;
  }else{
   jewelCheck(i>=0,'Select a pearl first.');
   if(a.kind==='remove')cs.splice(i,1);
   else if(a.kind==='rotate')cs[i].rotation=(cs[i].rotation+45)%360;
   else if(a.kind==='move'){const k=i+a.direction;if(k>=0&&k<cs.length)[cs[i],cs[k]]=[cs[k],cs[i]];}
   else if(a.kind==='pendant'){const toggle=cs[i].attachment==='strand';for(const c of cs)c.attachment='strand';if(toggle)cs[i].attachment='pendant';}
   else throw Error('Unknown action.');
  }
 }
 validateJewelry(n,pearls);return n;
}
