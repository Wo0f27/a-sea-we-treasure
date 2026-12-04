import {pearlSvg} from '../prl-p01/renderer.mjs';
import {initialState,tapSpot,startDive,selectShell,activeShell,nextShell,advanceShell} from './state.mjs';
import {icon,workshopArt} from './art.mjs';
const $=id=>document.getElementById(id);
let state=initialState(),view='dive';
const tabs=[...document.querySelectorAll('[data-view]')];
function showView(name,focus=false){
 view=name;
 for(const t of tabs){const active=t.dataset.view===name;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;$(t.dataset.view+'-panel').hidden=!active;if(active&&focus)t.focus();}
 if(name==='workshop'){if(!activeShell(state)||activeShell(state).stage==='collected'){const next=nextShell(state);if(next)state=selectShell(state,next.id);}renderWorkshop();}
 updateStats();
}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>showView(t.dataset.view));t.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();showView(tabs[e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+1)%tabs.length].dataset.view,true);}})});
function updateStats(){
 const n=state.shells.filter(s=>s.stage!=='collected').length;
 $('shell-count').textContent=n;$('pearl-count').textContent=state.pearls.length;$('trip-count').textContent='Dive '+state.round;
 $('open-workshop').disabled=n===0;
}
function spotLabel(s){return s.phase==='visible'?'Collect oyster':s.phase==='hidden'?(s.kind==='sand'?'Investigate sand mound':'Investigate seaweed'):s.kind==='fish'?'Tap fish':s.kind==='bubble'?'Pop bubbles':'Tap starfish';}
function setSpot(button,s){const kind=s.phase==='visible'?'shell':s.kind;button.className='spot '+kind;button.innerHTML=icon(kind);button.setAttribute('aria-label',spotLabel(s));}
function renderScene(){
 $('spots').replaceChildren();
 for(const s of state.spots){if(s.phase==='collected')continue;const b=document.createElement('button');b.type='button';b.style.setProperty('--x',s.x+'%');b.style.setProperty('--y',s.y+'%');b.dataset.key=s.key;setSpot(b,s);
 b.addEventListener('click',()=>{const r=tapSpot(state,s.key);state=r.state;$('dive-message').textContent=r.message;updateStats();
  if(r.kind==='collect'){b.disabled=true;b.classList.add('collect');b.setAttribute('aria-label','Collected shell');setTimeout(()=>b.remove(),470);}
  else if(r.kind==='uncover'){setSpot(b,state.spots.find(p=>p.key===s.key));b.classList.add('uncover');}
  else if(r.kind==='ambient'){b.classList.remove('react');void b.offsetWidth;b.classList.add('react');}
 });
 $('spots').append(b);}
 updateStats();
}
function renderWorkshop(message=''){
 const shell=activeShell(state),stage=shell?.stage;
 $('shell-art').innerHTML=workshopArt(shell);
 const labels={closed:'Tap to loosen the shell',cracked:'Tap again to reveal',revealed:'Tap to collect your pearls',collected:'Collected! ✧'};
 const titles={closed:'A little surprise awaits',cracked:'Something is shining…',revealed:shell?.rewards.length===1?'You found a pearl!':'You found '+(shell?.rewards.length||0)+' pearls!',collected:'A treasure to keep'};
 $('workshop-title').textContent=stage?titles[stage]:'Your basket is empty';
 $('shell-kind').textContent=shell?(shell.rewards.length>1?'Cluster shell':'Standard shell'):'No shell';
 $('tap-label').textContent=stage?labels[stage]:'Find a shell in the lagoon';$('shell-action').setAttribute('aria-label',$('tap-label').textContent);
 $('shell-action').disabled=!shell||stage==='collected';$('next-shell').disabled=!nextShell(state)||!!shell&&stage!=='collected';
 $('workshop-message').textContent=message||(stage==='revealed'?'A lovely little discovery. Take your time.':stage==='collected'?'Your pearls are in the tray below.':shell?'No rush. Open at your own pace.':'Tap Back to lagoon to explore.');
 $('tray-summary').textContent=state.pearls.length+' pearl'+(state.pearls.length===1?'':'s');
 $('pearl-tray').replaceChildren();if(!state.pearls.length){const e=document.createElement('div');e.className='empty';e.textContent='Your discoveries will appear here.';$('pearl-tray').append(e);}
 for(const [i,p] of state.pearls.entries()){const e=document.createElement('div');e.className='tray-item';e.innerHTML=pearlSvg(p.spec,'tray-'+i);const name=document.createElement('span');name.textContent=p.name;e.append(name);$('pearl-tray').append(e);}
 updateStats();
}
$('new-dive').addEventListener('click',()=>{state=startDive(state);$('dive-message').textContent='A fresh little stretch of the lagoon awaits.';renderScene();});
$('open-workshop').addEventListener('click',()=>showView('workshop'));
$('back-dive').addEventListener('click',()=>showView('dive'));
$('shell-action').addEventListener('click',()=>{const shell=activeShell(state);if(!shell)return;const result=advanceShell(state,shell.id);state=result.state;renderWorkshop(result.message);const b=$('shell-action');b.classList.remove('bump','revealed');void b.offsetWidth;b.classList.add(activeShell(state)?.stage==='revealed'?'revealed':'bump');});
$('next-shell').addEventListener('click',()=>{const next=nextShell(state);if(next){state=selectShell(state,next.id);renderWorkshop();}});
renderScene();showView('dive');
