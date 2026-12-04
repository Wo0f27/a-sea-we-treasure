import {pearlSvg} from '../prl-p01/renderer.mjs';
import {initialState,tapSpot,startDive,selectShell,activeShell,nextShell,advanceShell} from './state.mjs';
import {icon,workshopArt} from './art.mjs';
import {ownership,beginDraft,togglePearl,cancelDraft,saveDraft,deletePiece,exportBackup,parseBackup} from './inventory.mjs';
import {openDatabase,readRecord,commitRecord} from './storage.mjs';
const $=id=>document.getElementById(id);
let state=null,db=null,busy=false,view='dive';
const tabs=[...document.querySelectorAll('[data-view]')];
function status(message,error=false){$('save-status').textContent=message;$('save-status').className='save-status'+(error?' error':'');}
function lock(value){busy=value;document.body.classList.toggle('busy',value);document.body.setAttribute('aria-busy',String(value));}
async function transact(propose,after=()=>{},archive=false){
 if(busy||!state||!db)return false;
 lock(true);
 try{
  const proposed=propose(state);
  if(proposed!==state)state=await commitRecord(db,state.revision,proposed,{archive});
  status('Saved on this browser · revision '+state.revision);
  try{after();}catch(e){status('Save committed, but display needs a reload: '+e.message,true);}return true;
 }catch(e){status(e.message+' No unsaved changes were applied.',true);return false;}
 finally{lock(false);}
}
function showView(name,focus=false){
 if(!state||busy)return;
 view=name;
 for(const t of tabs){const active=t.dataset.view===name;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;$(t.dataset.view+'-panel').hidden=!active;if(active&&focus)t.focus();}
 if(name==='workshop'&&(!activeShell(state)||activeShell(state).stage==='collected')&&nextShell(state)){
  renderWorkshop();transact(s=>selectShell(s,nextShell(s).id),renderWorkshop);
 }else renderView();
}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>showView(t.dataset.view));t.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length;showView(tabs[next].dataset.view,true);}})});
function updateStats(){if(!state)return;const n=state.shells.filter(s=>s.stage!=='collected').length;$('shell-count').textContent=n;$('pearl-count').textContent=state.pearls.length;$('trip-count').textContent='Dive '+state.round;$('open-workshop').disabled=n===0;}
function spotLabel(s){return s.phase==='visible'?'Collect oyster':s.phase==='hidden'?(s.kind==='sand'?'Investigate sand mound':'Investigate seaweed'):s.kind==='fish'?'Tap fish':s.kind==='bubble'?'Pop bubbles':'Tap starfish';}
function setSpot(button,s){const kind=s.phase==='visible'?'shell':s.kind;button.className='spot '+kind;button.innerHTML=icon(kind);button.setAttribute('aria-label',spotLabel(s));}
function renderScene(){
 $('spots').replaceChildren();
 for(const s of state.spots){if(s.phase==='collected')continue;const b=document.createElement('button');b.type='button';b.style.setProperty('--x',s.x+'%');b.style.setProperty('--y',s.y+'%');b.dataset.key=s.key;setSpot(b,s);
 b.addEventListener('click',()=>{if(busy)return;const r=tapSpot(state,s.key);
  if(r.kind==='ambient'){ $('dive-message').textContent=r.message;b.classList.remove('react');void b.offsetWidth;b.classList.add('react');return;}
  transact(()=>r.state,()=>{$('dive-message').textContent=r.message;updateStats();if(r.kind==='collect'){b.disabled=true;b.classList.add('collect');setTimeout(()=>b.remove(),470);}else if(r.kind==='uncover'){setSpot(b,state.spots.find(p=>p.key===s.key));b.classList.add('uncover');}});
 });$('spots').append(b);}
 updateStats();
}
function renderWorkshop(message=''){
 const shell=activeShell(state),stage=shell?.stage;$('shell-art').innerHTML=workshopArt(shell);
 const labels={closed:'Tap to loosen the shell',cracked:'Tap again to reveal',revealed:'Tap to collect your pearls',collected:'Collected! ✧'};
 const titles={closed:'A little surprise awaits',cracked:'Something is shining…',revealed:shell?.rewards.length===1?'You found a pearl!':'You found '+(shell?.rewards.length||0)+' pearls!',collected:'A treasure to keep'};
 $('workshop-title').textContent=stage?titles[stage]:'Your basket is empty';$('shell-kind').textContent=shell?(shell.matched?'Matched cluster':shell.shellType+' shell'):'No shell';
 $('tap-label').textContent=stage?labels[stage]:'Find a shell in the lagoon';$('shell-action').setAttribute('aria-label',$('tap-label').textContent);
 $('shell-action').disabled=!shell||stage==='collected';$('next-shell').disabled=!nextShell(state)||!!shell&&stage!=='collected';
 $('workshop-message').textContent=message||(stage==='revealed'?'Your reward is saved. Collect when ready.':stage==='collected'?'Your pearls are in the collection.':shell?'No rush. Open at your own pace.':'Tap Back to lagoon to explore.');
 $('tray-summary').textContent=state.pearls.length+' pearls';$('pearl-tray').replaceChildren();
 if(!state.pearls.length){const e=document.createElement('div');e.className='empty';e.textContent='Your discoveries will appear here.';$('pearl-tray').append(e);}
 for(const [i,p] of state.pearls.slice(-18).entries()){const e=document.createElement('div');e.className='tray-item';e.innerHTML=pearlSvg(p.spec,'tray-'+i);const name=document.createElement('span');name.textContent=p.name;e.append(name);$('pearl-tray').append(e);}
 updateStats();
}
function element(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function renderCollection(){
 const counts={available:0,reserved:0,assigned:0};for(const p of state.pearls)counts[ownership(state,p.id)]++;
 $('ownership-summary').textContent=counts.available+' available · '+counts.reserved+' reserved · '+counts.assigned+' assigned';
 $('discovery-count').textContent=state.discoveries.length+' varieties';
 const grid=$('inventory-grid'),scroll=grid.scrollTop;grid.replaceChildren();
 const filter=$('filter').value;
 for(const [i,p] of state.pearls.entries()){
  const own=ownership(state,p.id),checked=state.draft?.ids.includes(p.id),can=state.draft&&!state.pieces.some(piece=>piece.id!==state.draft.pieceId&&piece.ids.includes(p.id));
  if(filter!=='all'&&filter!==own)continue;
  const b=element('button','','inventory-item');b.innerHTML=pearlSvg(p.spec,'inventory-'+i);b.append(element('strong',p.name),element('small',p.rarity+' · '+p.spec.sizeMm+' mm'),element('small',checked?'Selected':own));b.setAttribute('aria-pressed',String(!!checked));b.disabled=!can;
  b.addEventListener('click',()=>transact(s=>togglePearl(s,p.id),renderCollection));grid.append(b);
 }
 if(!grid.children.length)grid.append(element('div','No pearls to show yet.','empty'));grid.scrollTop=scroll;
 $('discovery-list').replaceChildren();for(const k of state.discoveries){const p=state.pearls.find(p=>p.variantKey===k);$('discovery-list').append(element('span',p.name+' · '+p.family.replace('_',' ')));}
 if(!state.discoveries.length)$('discovery-list').append(element('span','No discoveries yet'));
 $('draft-info').textContent=state.draft?state.draft.ids.length+' selected — tap pearls above to add or remove.':'No active draft.';
 $('begin-draft').disabled=!!state.draft||!state.pearls.length;$('cancel-draft').disabled=!state.draft;$('save-draft').disabled=!state.draft?.ids.length;
 $('saved-pieces').replaceChildren();
 for(const p of state.pieces){const row=element('div','','piece-row'),edit=element('button','Edit'),del=element('button','Return pearls','secondary');edit.disabled=del.disabled=!!state.draft;
  edit.addEventListener('click',()=>transact(s=>beginDraft(s,p.id),renderCollection));
  del.addEventListener('click',()=>{if(confirm('Return all pearls from this test setting to the collection?'))transact(s=>deletePiece(s,p.id),renderCollection);});
  row.append(element('span',p.id+' · '+p.ids.length+' pearls'),edit,del);$('saved-pieces').append(row);
 }
 updateStats();
}
function renderView(){if(view==='dive')renderScene();else if(view==='workshop')renderWorkshop();else renderCollection();}
$('new-dive').addEventListener('click',()=>transact(startDive,()=>{$('dive-message').textContent='A fresh little stretch of the lagoon awaits.';renderScene();}));
$('open-workshop').addEventListener('click',()=>showView('workshop'));$('back-dive').addEventListener('click',()=>showView('dive'));
$('shell-action').addEventListener('click',()=>{if(!state||busy)return;const shell=activeShell(state);if(!shell)return;const result=advanceShell(state,shell.id);transact(()=>result.state,()=>{renderWorkshop(result.message);const b=$('shell-action');b.classList.remove('bump','revealed');void b.offsetWidth;b.classList.add(activeShell(state)?.stage==='revealed'?'revealed':'bump');});});
$('next-shell').addEventListener('click',()=>{if(state&&nextShell(state))transact(s=>selectShell(s,nextShell(s).id),renderWorkshop);});
$('filter').addEventListener('change',()=>{if(state)renderCollection();});
$('begin-draft').addEventListener('click',()=>transact(s=>beginDraft(s),renderCollection));
$('cancel-draft').addEventListener('click',()=>transact(cancelDraft,renderCollection));
$('save-draft').addEventListener('click',()=>transact(saveDraft,renderCollection));
$('backup-text').addEventListener('click',()=>{if(state)$('backup-input').value=exportBackup(state);});
$('backup-download').addEventListener('click',()=>{if(!state)return;try{const url=URL.createObjectURL(new Blob([exportBackup(state)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='a-sea-we-treasure-p04-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status('Backup requested. Check your downloads, or use backup text.');}catch(e){status('Could not download. Use Show backup text.',true);}});
$('backup-file').addEventListener('change',async()=>{const f=$('backup-file').files[0];if(!f)return;try{if(f.size>12000000)throw Error('File is too large.');$('backup-input').value=await f.text();status('Backup loaded for validation; nothing restored yet.');}catch(e){status(e.message,true);}});
$('restore-save').addEventListener('click',()=>{if(!state||busy)return;try{const proposed=parseBackup($('backup-input').value);if(confirm('Restore '+proposed.pearls.length+' pearls from this backup? Your current save will be archived locally first.'))transact(()=>proposed,()=>{renderCollection();$('backup-input').value='';},true);}catch(e){status('Backup rejected: '+e.message,true);}});
$('recover-save').addEventListener('click',async()=>{if(!state||busy)return;try{const previous=await readRecord(db,'before-restore');if(!previous){status('No pre-restore save exists yet.');return;}if(confirm('Recover the archived save with '+previous.pearls.length+' pearls? The current save becomes the archive.'))transact(()=>previous,renderCollection,true);}catch(e){status(e.message,true);}});
async function init(){
 lock(true);
 try{db=await openDatabase();state=await readRecord(db);if(!state){const seed=crypto.getRandomValues(new Uint32Array(1))[0];try{state=await commitRecord(db,null,initialState(seed));}catch(e){state=await readRecord(db);if(!state)throw e;}}status('Saved on this browser · revision '+state.revision);renderScene();}
 catch(e){status('Save unavailable: '+e.message+' No new save was created. Reload or check browser storage permissions.',true);$('open-workshop').disabled=$('new-dive').disabled=true;}
 finally{lock(false);}
}
init();
