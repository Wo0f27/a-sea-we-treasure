// Exploration state; outcomes fixed at collection and persisted by the app.
import {generateShell} from './pearl-generator.mjs?v=8.0.0';
export const LAGOON='shallow-lagoon';
export const DIVE_REGIONS=Object.freeze({
 'shallow-lagoon':{name:'Shallow Lagoon',description:'Sunlit sands and familiar little marine friends.'},
 'coral-garden':{name:'Coral Garden',description:'Warm pink reefs and bright, colorful marine life.'},
 'moonlit-grotto':{name:'Moonlit Grotto',description:'A quiet violet-blue cavern with soft glimmers of light.'}
});
export function diveRegion(state){return state.region||LAGOON;}

// Frozen pre-v6.1 layout for validating existing saves and backups.
// The first visible oyster always uses slot 0 for the matched starter reward.
export const SPOTS=Object.freeze([
 {id:'oyster-a',kind:'shell',x:18,y:61},{id:'sand-a',kind:'sand',x:50,y:61},{id:'oyster-b',kind:'shell',x:82,y:61},
 {id:'weed-a',kind:'weed',x:18,y:84},{id:'oyster-c',kind:'shell',x:50,y:84},{id:'sand-b',kind:'sand',x:82,y:84},
 {id:'fish-a',kind:'fish',x:18,y:36},{id:'star-a',kind:'star',x:50,y:38},{id:'fish-b',kind:'fish',x:82,y:36},
 {id:'bubble-a',kind:'bubble',x:35,y:16},{id:'bubble-b',kind:'bubble',x:70,y:16}
].map(Object.freeze));
const collectible=kind=>['shell','sand','weed'].includes(kind);
export function legacyDive(round){
 // Preserve the exact historical layout, including the old mirrored dives.
 const mirror=round%2===0;
 return SPOTS.map((s,slot)=>({...s,slot,x:mirror?100-s.x:s.x,key:round+'-'+s.id,phase:collectible(s.kind)?(s.kind==='shell'?'visible':'hidden'):'ambient'}));
}
// Layout-only random stream: never changes the pearl generator or its rewards.
function layoutRandom(seed,round){
 let n=(seed^Math.imul(round,0x9e3779b1)^0x6f45a213)>>>0;
 return ()=>{n=(n+0x6d2b79f5)>>>0;let z=n;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296;};
}
export function newDive(round,seed=0){
 const random=layoutRandom(seed,round),range=(min,max)=>Math.round((min+(max-min)*random())*100)/100;
 // Stratified, jittered zones stay clear of the ambient layer, edges and other
 // touch targets. Shuffle which oyster/hiding place occupies each zone.
 const cells=[];
 for(const [minY,maxY] of [[59,64],[82,88]]){
  for(const [minX,maxX] of [[13,24],[43,57],[76,87]])cells.push({x:range(minX,maxX),y:range(minY,maxY)});
 }
 for(let i=cells.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
 return SPOTS.map((s,slot)=>({...s,...(slot<6?cells[slot]:{}),slot,key:round+'-'+s.id,phase:collectible(s.kind)?(s.kind==='shell'?'visible':'hidden'):'ambient'}));
}
export function initialLagoon(seed=Math.floor(Math.random()*0x100000000)){return {version:1,seed:seed>>>0,round:1,spots:newDive(1,seed>>>0),shells:[],pearls:[],active:null};}
// Presentation-only visitors: never serialized or used to generate rewards.
export function marineVisitors(round,region=LAGOON){
 const resident=region==='coral-garden'?'turtle':region==='moonlit-grotto'?'seahorse':'jelly';
 return [
  {id:resident+'-a',kind:resident,x:90,y:16,key:round+'-'+resident+'-a',phase:'ambient'},
  {id:'crab-a',kind:'crab',x:50,y:50,key:round+'-crab-a',phase:'ambient'},
  ...[['kelp-a','kelp',13],['coral-a','coral',32],['stone-a','pebbles',68],['anemone-a','anemone',87]].map(([id,kind,x])=>({id,kind,x,y:50,key:round+'-'+id,phase:'ambient'}))
 ];
}
// Every other dive holds a different friendly encounter. Derived from round,
// not the reward RNG or save schema; returning to a dive retains its visitor.
export function occasionalVisitor(round,region=LAGOON){
 if(round%2!==0)return null;
 const kinds=['turtle','seahorse','school'],kind=kinds[(round/2-1+(region==='coral-garden'?1:region==='moonlit-grotto'?2:0))%kinds.length];
 return {id:'guest-'+kind,kind,x:50,y:50,key:round+'-guest-'+kind,phase:'ambient'};
}
export const remainingShells=state=>state.spots.filter(s=>s.phase==='visible'||s.phase==='hidden').length;
const result=(state,message,kind)=>({state,message,kind});
export function tapSpot(state,key){
 const spot=state.spots.find(s=>s.key===key)||marineVisitors(state.round,diveRegion(state)).find(s=>s.key===key)||[occasionalVisitor(state.round,diveRegion(state))].find(s=>s?.key===key);
 if(!spot)return result(state,'That spot belongs to an earlier dive.','ignored');
 if(spot.phase==='collected')return result(state,'This oyster is already in your basket.','ignored');
 if(spot.phase==='ambient')return result(state,{fish:'A little fish says hello with a splash of bubbles!',bubble:'Pop! A tiny bubble floats away.',star:'The starfish wiggles hello.',jelly:'The little jellyfish pulses and glows!',crab:'The little crab scuttles sideways and waves its claws!',kelp:'The seaweed sways in the current!',coral:'The coral releases tiny bubbles!',pebbles:'A little cloud of sand drifts away!',anemone:'The anemone curls up and opens again!',turtle:'The sea turtle paddles a friendly hello!',seahorse:'The seahorse twirls its tiny tail!',school:'The shimmering school scatters and gathers again!'}[spot.kind],'ambient');
 const phase=spot.phase==='hidden'?'visible':'collected';
 const spots=state.spots.map(s=>s.key===key?{...s,phase}:s);
 if(phase==='visible')return result({...state,spots},'An oyster was hiding here! Tap it to collect.','uncover');
 const shell=generateShell(state.seed,state.round,spot.slot);
 if(state.shells.some(s=>s.id===shell.id))return result(state,'This oyster is already in your basket.','ignored');
 const next={...state,spots,shells:[...state.shells,shell]};
 return result(next,remainingShells(next)===0?'You found every oyster here! Explore again whenever you like.':'A little oyster joins your basket!','collect');
}
export function startDive(state,region=diveRegion(state)){
 if(!Object.hasOwn(DIVE_REGIONS,region))throw Error('Unknown diving location.');
 const location=state.version===3?{version:3,region}:state.version===2||region!==LAGOON?{version:2,region}:{};
 return {...state,...location,round:state.round+1,spots:newDive(state.round+1,state.seed)};
}
export function spotLabel(spot){
 if(spot.phase==='collected')return 'Collected oyster';
 if(spot.phase==='visible')return 'Collect oyster';
 if(spot.phase==='hidden')return spot.kind==='sand'?'Investigate sand mound':'Investigate seaweed';
 return {fish:'Say hello to fish',bubble:'Pop bubbles',star:'Tap starfish',jelly:'Say hello to jellyfish',crab:'Say hello to crab',kelp:'Brush the seaweed',coral:'Tap coral',pebbles:'Brush the pebbles',anemone:'Tap anemone',turtle:'Greet the visiting sea turtle',seahorse:'Greet the visiting seahorse',school:'Greet the passing school of fish'}[spot.kind];
}
export function basketLabel(n){return n+' unopened shell'+(n===1?'':'s');}


// Fishing uses a separate slot namespace, preserving every diving reward and layout.
export function catchFishingShell(state){
 const slots=state.shells.filter(s=>s.round===state.round&&s.slot>=6).map(s=>s.slot);
 const slot=6+slots.length;
 if(slot>1000000)throw Error('That is a very full basket! Explore a fresh dive to continue.');
 return {...state,version:3,region:diveRegion(state),shells:[...state.shells,generateShell(state.seed,state.round,slot)]};
}
