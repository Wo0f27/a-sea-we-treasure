// Production save schema v3 (legacy v1/v2 migrate on read). Freeze generator v1 semantics for future migrations.
import {initialLagoon,newDive,legacyDive,DIVE_REGIONS} from './lagoon.mjs?v=8.0.0';
import {generateShell,RARITIES,VARIANTS} from './pearl-generator.mjs?v=8.0.0';
import {validatePreferences} from './world.mjs?v=8.0.0';
import {emptyJewelry,validateJewelry} from './jewelry-model.mjs?v=8.0.0';
const guard=(ok,message)=>{if(!ok)throw Error(message);};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const keys=(x,ks)=>object(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const unique=xs=>new Set(xs).size===xs.length;
const equal=(a,b)=>Object.is(a,b)||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>equal(x,b[i]))||object(a)&&object(b)&&keys(a,Object.keys(b))&&Object.keys(a).every(k=>equal(a[k],b[k]));
export const BACKUP_FORMAT='a-sea-we-treasure';
export const BACKUP_LIMIT=24000000;
export const discoveries=state=>[...new Set(state.pearls.map(p=>p.variantKey))].sort();
export function createSave(state=initialLagoon(),preferences=validatePreferences(null)){
 return {schemaVersion:3,jewelry:emptyJewelry(),revision:0,state,favorites:[],discoveries:discoveries(state),preferences};
}
export function snapshot(record,state,favorites,preferences){return {...record,state,favorites,discoveries:discoveries(state),preferences};}
export function validateSave(raw){
 guard([1,2,3].includes(raw?.schemaVersion),'Unsupported save version.');
 if(raw.schemaVersion===1){
  guard(keys(raw,['schemaVersion','revision','state','favorites','discoveries','preferences']),'Invalid legacy record.');
  raw={...raw,schemaVersion:3,jewelry:emptyJewelry()};
 }
 guard(keys(raw,['schemaVersion','revision','state','favorites','discoveries','preferences','jewelry'])&&int(raw.revision,0,Number.MAX_SAFE_INTEGER-1),'Invalid save record.');
 const s=raw.state;
 guard(((s?.version===1&&keys(s,['version','seed','round','spots','shells','pearls','active']))||([2,3].includes(s?.version)&&keys(s,['version','seed','round','spots','shells','pearls','active','region'])&&Object.hasOwn(DIVE_REGIONS,s.region)))&&int(s.seed,0,4294967295)&&int(s.round,1,1000000),'Invalid lagoon counters.');
 guard(Array.isArray(s.shells)&&Array.isArray(s.pearls)&&Array.isArray(s.spots)&&Array.isArray(raw.favorites)&&Array.isArray(raw.discoveries),'Invalid collections.');
 guard(s.shells.length<=s.round*(s.version===3?1000001:6)&&unique(s.shells.map(x=>x?.id)),'Duplicate or excessive shells.');
 const shellMap=new Map(),expectedPearls=new Map(),fishingCounts=new Map();
 for(const sh of s.shells){
  guard(object(sh)&&int(sh.round,1,s.round)&&int(sh.slot,0,s.version===3?1000000:5)&&['closed','cracked','revealed','collected'].includes(sh.stage),'Invalid shell.');
  guard(equal(sh,{...generateShell(s.seed,sh.round,sh.slot),stage:sh.stage}),'Shell outcome has changed.');
  if(sh.slot>=6){const count=fishingCounts.get(sh.round)||0;guard(sh.slot===6+count,'Invalid fishing sequence.');fishingCounts.set(sh.round,count+1);}
  shellMap.set(sh.id,sh);
  if(sh.stage==='collected')for(const p of sh.rewards)expectedPearls.set(p.id,p);
 }
 guard(s.pearls.length===expectedPearls.size&&unique(s.pearls.map(p=>p?.id))&&s.pearls.every(p=>equal(p,expectedPearls.get(p?.id))),'Missing, duplicate or altered pearl.');
 guard(equal(raw.discoveries,discoveries(s)),'Invalid discovery catalog.');
 guard(unique(raw.favorites)&&raw.favorites.every(id=>expectedPearls.has(id)),'Invalid favorites.');
 guard(s.active===null||shellMap.has(s.active),'Invalid active shell.');
 guard(s.shells.filter(sh=>sh.stage==='cracked'||sh.stage==='revealed').every(sh=>sh.id===s.active),'Invalid partial opening.');
 // Accept a whole historical layout or a whole seeded layout, never a mixture.
 // Existing in-progress dives stay exactly as saved until Explore again.
 const matchesLayout=layout=>s.spots.length===layout.length&&layout.every((target,i)=>equal(s.spots[i],{...target,phase:s.spots[i]?.phase}));
 const spots=[newDive(s.round,s.seed),legacyDive(s.round)].find(matchesLayout);
 guard(spots,'Invalid lagoon layout.');
 for(let i=0;i<spots.length;i++){
  const target=spots[i],actual=s.spots[i],phase=actual?.phase;
  guard(phase===target.phase||target.phase==='hidden'&&phase==='visible'||target.phase!=='ambient'&&phase==='collected','Invalid spot phase.');
  guard(equal(actual,{...target,phase}),'Invalid spot outcome.');
  if(target.phase!=='ambient')guard(shellMap.has('shell-'+s.round+'-'+target.slot)===(phase==='collected'),'Basket and lagoon disagree.');
 }
 guard(equal(raw.preferences,validatePreferences(raw.preferences)),'Invalid preferences.');
 if(raw.schemaVersion===2){
  validateJewelry(raw.jewelry,s.pearls,{legacy:true});
  const jewelry=structuredClone(raw.jewelry);for(const p of jewelry.pieces)p.design.baseStyle='fine';if(jewelry.draft)jewelry.draft.design.baseStyle='fine';
  raw={...raw,schemaVersion:3,jewelry};
 }
 validateJewelry(raw.jewelry,s.pearls);
 return structuredClone(raw);
}
export function exportBackup(record){return JSON.stringify({format:BACKUP_FORMAT,save:validateSave(record)},null,2);}
export function parseBackup(text){
 guard(typeof text==='string'&&text.length<=BACKUP_LIMIT,'Backup is too large.');
 const b=JSON.parse(text);
 guard(keys(b,['format','save'])&&b.format===BACKUP_FORMAT,'Not a production A Sea We Treasure backup.');
 return validateSave(b.save);
}
export function toggleFavorite(record,id){
 if(!record.state.pearls.some(p=>p.id===id))return record.favorites;
 return record.favorites.includes(id)?record.favorites.filter(x=>x!==id):[...record.favorites,id];
}
export const ARCHIVE_PAGE_SIZE=12;
export const CATALOG_TOTAL=VARIANTS.flat().length;
export function archiveView(record,{mode='collection',rarity='',shape='',color='',favorite=false,sort='newest',page=0}={}){
 const faves=new Set(record.favorites);
 let items=record.state.pearls.slice().reverse().filter(p=>(!rarity||p.rarity===rarity)&&(!shape||p.spec.shape===shape)&&(!color||p.spec.bodyColor===color)&&(!favorite||faves.has(p.id)));
 if(sort==='rarity')items.sort((a,b)=>RARITIES.indexOf(b.rarity)-RARITIES.indexOf(a.rarity));
 if(sort==='size')items.sort((a,b)=>b.spec.sizeMm-a.spec.sizeMm);
 if(sort==='name')items.sort((a,b)=>a.name.localeCompare(b.name));
 if(mode==='catalog'){
  const counts=new Map();for(const p of record.state.pearls)counts.set(p.variantKey,(counts.get(p.variantKey)||0)+1);
  const seen=new Set();items=items.filter(p=>{if(seen.has(p.variantKey))return false;seen.add(p.variantKey);return true;}).map(p=>({...p,count:counts.get(p.variantKey)}));
 }
 const total=items.length,pages=Math.max(1,Math.ceil(total/ARCHIVE_PAGE_SIZE)),index=Math.max(0,Math.min(pages-1,Number.isInteger(page)?page:0));
 return {total,pages,index,items:items.slice(index*ARCHIVE_PAGE_SIZE,(index+1)*ARCHIVE_PAGE_SIZE)};
}

