// Shell state machine. All outcomes originate in the collected shell record.
export const unopenedCount=state=>state.shells.filter(s=>s.stage!=='collected').length;
export const activeShell=state=>state.shells.find(s=>s.id===state.active)||null;
export const nextShell=state=>state.shells.find(s=>s.stage!=='collected')||null;
export function selectNextShell(state){
 const active=activeShell(state);
 if(active&&active.stage!=='collected')return state;
 const next=nextShell(state);
 return next?{...state,active:next.id}:state;
}
const shellEvent=(state,message,kind)=>({state,message,kind});
export function advanceShell(state,id,expectedStage){
 const shell=activeShell(state);
 if(!shell||shell.id!==id||shell.stage!==expectedStage||shell.stage==='collected')return shellEvent(state,'Choose an unopened shell.','ignored');
 const next={closed:'cracked',cracked:'revealed',revealed:'collected'}[shell.stage];
 if(!next)return shellEvent(state,'This shell cannot be opened.','ignored');
 const shells=state.shells.map(s=>s.id===id?{...s,stage:next}:s);
 if(next==='collected'){
  const owned=new Set(state.pearls.map(p=>p.id));
  const rewards=shell.rewards.filter(p=>!owned.has(p.id));
  const pearls=[...state.pearls,...rewards];
  return shellEvent({...state,shells,pearls},rewards.length===1?'A pearl joins your treasure tray!':rewards.length+' pearls join your treasure tray!','reward');
 }
 return shellEvent({...state,shells},next==='cracked'?'It’s beginning to open. Tap once more!':'Look what was hiding inside!','reveal');
}
export const pearlLabel=n=>n+' pearl'+(n===1?'':'s');
export const STAGE_COPY=Object.freeze({
 closed:{title:'A little surprise awaits',action:'Tap to loosen the shell',step:'1 · Loosen',message:'Take your time. A gentle tap is all it needs.'},
 cracked:{title:'Something is shining…',action:'Tap again to reveal',step:'2 · Reveal',message:'The shell is loosening. Tap again to peek inside.'},
 revealed:{title:'You found a treasure!',action:'Tap to collect your pearls',step:'3 · Collect',message:'The pearls are ready to take home.'},
 collected:{title:'A treasure to keep',action:'Collected! ✧',step:'Complete',message:'Your pearls are in the tray. Open another shell or go diving.'}
});
export const TRAY_PAGE_SIZE=12;
export function trayPage(state,page=0){
 const pages=Math.max(1,Math.ceil(state.pearls.length/TRAY_PAGE_SIZE));
 const index=Math.max(0,Math.min(pages-1,Number.isInteger(page)?page:0));
 // Latest collected first; a page is bounded, without hiding any older specimens.
 const start=state.pearls.length-index*TRAY_PAGE_SIZE,end=Math.max(0,start-TRAY_PAGE_SIZE);
 return {index,pages,items:state.pearls.slice(end,start).reverse()};
}
