import {initialState,newDive,SPOTS} from './state.mjs';
import {generateShell} from './generator.mjs';
const assertSave=(ok,message)=>{if(!ok)throw new Error(message);};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const unique=xs=>new Set(xs).size===xs.length;
const equal=(a,b)=>Object.is(a,b)||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>equal(x,b[i]))||obj(a)&&obj(b)&&sameKeys(a,Object.keys(b))&&Object.keys(a).every(k=>equal(a[k],b[k]));
const sameKeys=(o,keys)=>obj(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
export function ownership(s,id){
 const piece=s.pieces.find(p=>p.ids.includes(id));
 if(piece)return 'assigned';
 if(s.draft?.ids.includes(id))return 'reserved';
 return 'available';
}
export function beginDraft(s,pieceId=null){
 if(s.draft)throw new Error('Finish or cancel the current draft first.');
 const piece=s.pieces.find(p=>p.id===pieceId);
 if(pieceId&&!piece)throw new Error('Piece not found.');
 return {...s,draft:{pieceId,ids:piece?[...piece.ids]:[]}};
}
export function togglePearl(s,id){
 if(!s.draft||!s.pearls.some(p=>p.id===id))throw new Error('Open a draft and choose a collected pearl.');
 const ids=s.draft.ids;
 if(ids.includes(id))return {...s,draft:{...s.draft,ids:ids.filter(x=>x!==id)}};
 if(s.pieces.some(p=>p.id!==s.draft.pieceId&&p.ids.includes(id)))throw new Error('That pearl belongs to another piece.');
 if(ids.length>=18)throw new Error('This test setting holds up to 18 pearls.');
 return {...s,draft:{...s.draft,ids:[...ids,id]}};
}
export function cancelDraft(s){return {...s,draft:null};}
export function saveDraft(s){
 if(!s.draft||!s.draft.ids.length)throw new Error('Choose at least one pearl.');
 const id=s.draft.pieceId||'piece-'+(s.pieceSeq+1),pieceSeq=s.pieceSeq+(s.draft.pieceId?0:1);
 return {...s,pieceSeq,draft:null,pieces:[...s.pieces.filter(p=>p.id!==id),{id,ids:[...s.draft.ids]}]};
}
export function deletePiece(s,id){
 if(s.draft)throw new Error('Finish or cancel the draft first.');
 if(!s.pieces.some(p=>p.id===id))throw new Error('Piece not found.');
 return {...s,pieces:s.pieces.filter(p=>p.id!==id)};
}
// No production save existed before this lab. Version 0 is explicit prototype migration fixture.
export function migrateSave(input){
 if(input?.schemaVersion===0){
  assertSave(sameKeys(input,['schemaVersion','seed','round','spots','shells','pearls','active']),'Unexpected legacy fields.');
  const {schemaVersion,...old}=input;
  return {...old,schemaVersion:1,revision:0,discoveries:[...new Set(old.pearls.map(p=>p.variantKey))].sort(),draft:null,pieces:[],pieceSeq:0};
 }
 if(input?.schemaVersion!==1)throw new Error('Unsupported save version.');
 return input;
}
export function validateSave(raw){
 const s=migrateSave(raw);
 const keys=['schemaVersion','revision','seed','round','spots','shells','pearls','active','discoveries','pieces','draft','pieceSeq'];
 assertSave(sameKeys(s,keys),'Unexpected save fields.');
 assertSave(int(s.revision,0,Number.MAX_SAFE_INTEGER-1)&&int(s.seed,0,4294967295)&&int(s.round,1,1000000),'Invalid save counters.');
 assertSave(Array.isArray(s.shells)&&Array.isArray(s.pearls)&&Array.isArray(s.spots)&&Array.isArray(s.pieces)&&Array.isArray(s.discoveries),'Invalid collections.');
 assertSave(s.shells.length<=s.round*6&&unique(s.shells.map(x=>x?.id)),'Duplicate or excessive shells.');
 const shellMap=new Map(),expectedPearls=new Map();
 for(const sh of s.shells){
  const m=/^shell-([1-9]\d*)-([0-5])$/.exec(sh?.id);
  assertSave(m&&int(Number(m[1]),1,s.round)&&['closed','cracked','revealed','collected'].includes(sh.stage),'Invalid shell.');
  const gen=generateShell(s.seed,Number(m[1]),Number(m[2]));
  assertSave(equal(sh,{...gen,stage:sh.stage}),'Shell outcome has changed.');
  shellMap.set(sh.id,sh);
  if(sh.stage==='collected')for(const p of sh.rewards)expectedPearls.set(p.id,p);
 }
 assertSave(s.pearls.length===expectedPearls.size&&unique(s.pearls.map(p=>p?.id))&&s.pearls.every(p=>equal(p,expectedPearls.get(p?.id))),'Missing, duplicate or altered pearl.');
 assertSave(equal(s.discoveries,[...new Set(s.pearls.map(p=>p.variantKey))].sort()),'Invalid discovery catalog.');
 assertSave(s.active===null||shellMap.has(s.active),'Invalid active shell.');
 const spots=newDive(s.round,s.seed);
 assertSave(s.spots.length===spots.length,'Invalid lagoon.');
 for(let i=0;i<spots.length;i++){
  const target=spots[i],actual=s.spots[i],phase=actual?.phase;
  assertSave(phase===target.phase||target.phase==='hidden'&&phase==='visible'||target.shell&&phase==='collected','Invalid spot phase.');
  assertSave(equal(actual,{...target,phase}),'Invalid spot outcome.');
  if(target.shell)assertSave(shellMap.has(target.shell.id)===(phase==='collected'),'Basket and lagoon disagree.');
 }
 assertSave(int(s.pieceSeq,0,Number.MAX_SAFE_INTEGER-1)&&unique(s.pieces.map(p=>p?.id)),'Invalid piece counter or IDs.');
 const assigned=new Set();
 const validIds=ids=>Array.isArray(ids)&&ids.length<=18&&unique(ids)&&ids.every(id=>expectedPearls.has(id));
 for(const p of s.pieces){
  const m=/^piece-([1-9]\d*)$/.exec(p?.id);
  assertSave(sameKeys(p,['id','ids'])&&m&&int(Number(m[1]),1,s.pieceSeq)&&validIds(p.ids)&&p.ids.length>0,'Invalid piece.');
  for(const id of p.ids){assertSave(!assigned.has(id),'Pearl assigned twice.');assigned.add(id);}
 }
 if(s.draft!==null){
  assertSave(sameKeys(s.draft,['pieceId','ids'])&&validIds(s.draft.ids)&&(s.draft.pieceId===null||s.pieces.some(p=>p.id===s.draft.pieceId)),'Invalid draft.');
  assertSave(s.draft.ids.every(id=>!s.pieces.some(p=>p.id!==s.draft.pieceId&&p.ids.includes(id))),'Draft conflicts with another piece.');
 }
 return structuredClone(s);
}
export function exportBackup(s){return JSON.stringify({format:'a-sea-we-treasure-p04',save:validateSave(s)},null,2);}
export function parseBackup(text){
 if(typeof text!=='string'||text.length>12000000)throw new Error('Backup exceeds prototype limit.');
 const b=JSON.parse(text);
 assertSave(sameKeys(b,['format','save'])&&b.format==='a-sea-we-treasure-p04','Unrecognized backup format.');
 return validateSave(b.save);
}
export function nextRevision(current,proposed){return validateSave({...proposed,revision:current.revision+1});}
