import {generateShell} from './generator.mjs';
export const SPOTS=[
 {id:'shell-a',kind:'shell',x:18,y:73},{id:'shell-b',kind:'shell',x:70,y:76},
 {id:'sand-a',kind:'sand',x:44,y:83},{id:'shell-c',kind:'shell',x:86,y:57},
 {id:'weed-a',kind:'weed',x:13,y:53},{id:'sand-b',kind:'sand',x:62,y:57},
 {id:'fish-a',kind:'fish',x:28,y:30},{id:'fish-b',kind:'fish',x:73,y:35},
 {id:'bubble-a',kind:'bubble',x:51,y:19},{id:'bubble-b',kind:'bubble',x:87,y:20},
 {id:'star-a',kind:'star',x:33,y:57}
];
export function newDive(round,seed){
 return SPOTS.map((s,i)=>({...s,key:round+'-'+s.id,phase:['shell','sand','weed'].includes(s.kind)?(s.kind==='shell'?'visible':'hidden'):'ambient',shell:['shell','sand','weed'].includes(s.kind)?generateShell(seed,round,i):null}));
}
export function initialState(seed){return {schemaVersion:1,revision:0,seed,round:1,spots:newDive(1,seed),shells:[],pearls:[],active:null,discoveries:[],pieces:[],draft:null,pieceSeq:0};}
const event=(state,message,kind)=>({state,message,kind});
export function tapSpot(state,key){
 const spot=state.spots.find(s=>s.key===key);if(!spot)return event(state,'That spot belongs to an earlier dive.','ignored');
 if(spot.phase==='collected')return event(state,'Already collected.','ignored');
 if(spot.phase==='ambient')return event(state,spot.kind==='fish'?'A little fish darts away!':spot.kind==='bubble'?'Pop!':'The starfish wiggles hello.','ambient');
 const phase=spot.phase==='hidden'?'visible':'collected';
 const spots=state.spots.map(s=>s.key===key?{...s,phase}:s);
 if(phase==='visible')return event({...state,spots},'You uncovered an oyster! Tap it to collect.','uncover');
 if(state.shells.some(s=>s.id===spot.shell.id))return event(state,'Already collected.','ignored');
 return event({...state,spots,shells:[...state.shells,spot.shell]},'Shell added to your basket.','collect');
}
export function startDive(state){return {...state,round:state.round+1,spots:newDive(state.round+1,state.seed)};}
export function selectShell(state,id){
 if(!state.shells.some(s=>s.id===id&&s.stage!=='collected'))return state;
 return {...state,active:id};
}
export function activeShell(state){return state.shells.find(s=>s.id===state.active)||null;}
export function nextShell(state){return state.shells.find(s=>s.stage!=='collected')||null;}
export function advanceShell(state,id){
 const shell=activeShell(state);if(!shell||shell.id!==id||shell.stage==='collected')return event(state,'Choose an unopened shell.','ignored');
 const next={closed:'cracked',cracked:'revealed',revealed:'collected'}[shell.stage];
 const shells=state.shells.map(s=>s.id===id?{...s,stage:next}:s);
 if(next==='collected'){
  const owned=new Set(state.pearls.map(p=>p.id));const pearls=[...state.pearls,...shell.rewards.filter(p=>!owned.has(p.id))];
  return event({...state,shells,pearls,discoveries:[...new Set(pearls.map(p=>p.variantKey))].sort()},shell.rewards.length===1?'A pearl added to your tray!':shell.rewards.length+' pearls added to your tray!','reward');
 }
 return event({...state,shells},next==='cracked'?'It is beginning to open.':'Look what was inside!','reveal');
}
