import {COLORS,SHAPES} from './pearl-catalog.mjs?v=8.0.0';
export const RARITIES=['common','uncommon','rare','exceptional','legendary'];
export const VARIANTS=[
 [['freshwater','ivory','rose','round'],['freshwater','blush','silver','oval'],['akoya','snow_white','silver','round']],
 [['freshwater','peach','rose','drop'],['akoya','cream','golden','semi_round'],['freshwater','lavender','violet','button']],
 [['south_sea','champagne','golden','round'],['tahitian','charcoal','green','baroque'],['freshwater','seafoam','green','pear']],
 [['south_sea','golden','golden','round'],['tahitian','peacock','rainbow','circled']],
 [['tahitian','deep_plum','rainbow','drop'],['south_sea','honey','golden','round']]
];
function seeded(seed){let x=seed>>>0;return ()=>{x=(x+0x6D2B79F5)>>>0;let z=x;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296;};}
export function generateShell(seed,round,slot){
 const roll=seeded((seed^Math.imul(round,0x9E3779B1)^Math.imul(slot+1,0x85EBCA6B))>>>0);
 const typeRoll=roll(),starter=round===1&&slot===0;
 const shellType=starter?'cluster':typeRoll<.65?'standard':typeRoll<.95?'cluster':'treasure';
 const count=starter?3:shellType==='standard'?1:shellType==='cluster'?2+Math.floor(roll()*4):4+Math.floor(roll()*3);
 const matched=starter||count>1&&roll()<.65;
 const choose=()=>{const r=roll(),level=r<.45?0:r<.75?1:r<.92?2:r<.99?3:4;return {rarity:RARITIES[level],variant:VARIANTS[level][Math.floor(roll()*VARIANTS[level].length)],size:5+Math.floor(roll()*8)};};
 const shared=starter?{rarity:'common',variant:VARIANTS[0][0],size:7}:choose();
 const batchId='shell-'+round+'-'+slot,origin=slot>=6?'harbor-fishing':'shallow-lagoon';
 const rewards=Array.from({length:count},(_,i)=>{
  const {rarity,variant,size}=matched?shared:choose(),[family,bodyColor,overtone,shape]=variant;
  const spec={bodyColor,overtone,shape,sizeMm:size,luster:Number((.55+roll()*.43).toFixed(3)),surface:shape==='baroque'?'organic':shape==='circled'?'circled':'smooth',visualSeed:Math.floor(roll()*4294967296)};
  return {id:'pearl-'+round+'-'+slot+'-'+i,schemaVersion:1,family,rarity,origin,batchId,variantKey:variant.join(':'),name:COLORS[bodyColor][0]+' '+SHAPES[shape].toLowerCase()+' pearl',spec};
 });
 return {id:batchId,origin,round,slot,shellType,matched,rewards,stage:'closed'};
}

