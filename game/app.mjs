import {createSeaAudio,loadAudio,saveAudio} from './audio.mjs?v=8.0.0';
import {LOCATIONS,DESTINATIONS,ROUTES,MAP_PINS,GUIDE,resolveRoute,routeHash,loadPreferences,savePreferences,validatePreferences} from './world.mjs?v=8.0.0';
import {icon} from './icons.mjs?v=8.0.0';
import {GUIDE_NAME,getTutorial,stepAt,mascot,syncSticker} from './tutorial.mjs?v=8.0.0';
import {initialLagoon,marineVisitors,occasionalVisitor,DIVE_REGIONS,diveRegion,remainingShells,tapSpot,startDive,catchFishingShell,spotLabel,basketLabel} from './lagoon.mjs?v=8.0.0';
import {lagoonIcon} from './lagoon-art.mjs?v=8.0.0';
import {activeShell,nextShell,selectNextShell,advanceShell,unopenedCount,pearlLabel,STAGE_COPY,trayPage} from './workshop.mjs?v=8.0.0';
import {pearlSvg} from './pearl-renderer.mjs?v=8.0.0';
import {OVERTONES,COLORS,SHAPES} from './pearl-catalog.mjs?v=8.0.0';
import {workshopArt} from './workshop-art.mjs?v=8.0.0';
import {createSave,snapshot,archiveView,discoveries,toggleFavorite,CATALOG_TOTAL,exportBackup,parseBackup,BACKUP_LIMIT} from './collection.mjs?v=8.0.0';
import {RARITIES} from './pearl-generator.mjs?v=8.0.0';
import {openDatabase,readRecord,commitRecord} from './save-store.mjs?v=8.0.0';
import {changeJewelry,pearlOwnership,jewelryLayout,JEWEL_TYPES,BASE_STYLES,canSaveDesign} from './jewelry-model.mjs?v=8.0.0';
import {jewelrySvg} from './jewelry-render.mjs?v=8.0.0';
import {makeExport,svgBlob,pngBlob} from './jewelry-export.mjs?v=8.0.0';
import {atelierSceneMarkup} from './atelier-ui.mjs?v=8.0.0';
const $=id=>document.getElementById(id);
const storage=()=>{try{return window.localStorage;}catch{return null;}};
const seaAudio=createSeaAudio(window.AudioContext||window.webkitAudioContext);
let soundOn=loadAudio(storage());seaAudio.enable(soundOn);
let pref=loadPreferences(storage()),current=null,tutorialRoute='harbor',tutorialIndex=0,tutorialOrigin=null;
let jewelBackground='transparent';
let lagoon=initialLagoon(),lagoonMessage='Tap the oysters, sand and seaweed to see what you find.';
let workshopMessage='',trayIndex=0;
let fishingPhase='idle',fishingMode=false;
let record=createSave(lagoon,pref),db=null,revision=null,pending=0,failed=false,loading=true,restoring=false,queue=Promise.resolve(),saveError='';
let archiveFilters={mode:'collection',rarity:'',shape:'',color:'',favorite:false,sort:'newest',page:0},restoreCandidate=null,backupReadSeq=0;
const dbFactory=()=>{try{return window.indexedDB;}catch{return null;}};
function saveStatus(){
 const el=$('save-status');if(!el)return;
 el.textContent=loading?'Opening your treasure book…':restoring?(jewelBusy?'Saving your jewelry…':'Restoring your treasure book…'):failed?'Not saved on this browser · '+saveError+' Use Archive to export a backup.':pending?'Saving your treasures…':'✓ Treasures saved on this browser';
 el.dataset.state=failed?'warning':loading||pending||restoring?'busy':'saved';
 if($('restore-confirm'))$('restore-confirm').disabled=!restoreCandidate||loading||restoring||pending>0;
}
function adopt(saved){fishingPhase='idle';record=saved;lagoon=saved.state;pref=saved.preferences;revision=saved.revision;trayIndex=0;workshopMessage='';lagoonMessage='Tap the oysters, sand and seaweed to see what you find.';}
function persist(){
 record=snapshot(record,lagoon,record.favorites,pref);
 if(!db||failed){saveStatus();return;}
 const proposed=record;pending++;saveStatus();
 queue=queue.then(async()=>{
  if(failed)return;
  try{const saved=await commitRecord(db,revision,proposed);revision=saved.revision;record={...record,revision};}
  catch(e){failed=true;saveError=e.message||'Your last saved copy is unchanged.';}
 }).finally(()=>{pending--;saveStatus();});
}
async function initialize(factory){
 try{
  db=await openDatabase(factory);
  let saved=await readRecord(db);
  if(!saved){
   try{saved=await commitRecord(db,null,record);}
   catch(e){saved=await readRecord(db);if(!saved)throw e;}
  }
  adopt(saved);
 }catch(e){failed=true;saveError='Existing saved data has not been replaced. '+(e.message||'Storage unavailable.');db?.close();db=null;}
 loading=false;saveStatus();syncRoute(true);
}
const systemMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function updateGuideImages(){for(const img of document.querySelectorAll('[data-guide-gif]')){const dialog=img.closest('dialog'),visible=!img.parentElement.closest('[hidden]')&&(!dialog||dialog.open);syncSticker(img,visible&&!pref.reduceMotion&&!systemMotion?.matches);}}
if(systemMotion?.addEventListener)systemMotion.addEventListener('change',updateGuideImages);else systemMotion?.addListener?.(updateGuideImages);
const link=(key,label,cls='')=>'<a class="'+cls+'" href="'+routeHash(key)+'">'+label+'</a>';
function save(){if(loading||restoring)return;pref=validatePreferences(pref);const ok=savePreferences(storage(),pref);$('pref-status').textContent=ok?'Preferences saved on this browser.':'Preferences apply for this visit only.';applyPrefs();persist();}
function applyPrefs(){document.documentElement.dataset.reduceMotion=String(pref.reduceMotion);$('motion-pref').checked=pref.reduceMotion;$('guide-pref').checked=!pref.guideDismissed;const guide=$('guide');if(guide)guide.hidden=pref.guideDismissed;const bubble=$('location-guide');if(bubble)bubble.hidden=pref.guideDismissed;updateGuideImages();}
function navigation(){
 $('world-nav').innerHTML=ROUTES.map(key=>link(key,icon(LOCATIONS[key].icon)+'<span>'+LOCATIONS[key].short+'</span>','nav-item')).join('');
}
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function guideBubble(key){return '<div class="guide-bubble"><div class="guide-portrait">'+mascot()+'</div><div class="guide-speech"><p class="guide-speaker">'+escapeText(GUIDE_NAME)+'</p><p>'+escapeText(getTutorial(key).greeting)+'</p><button id="scene-help" class="guide-help" type="button" aria-haspopup="dialog">Need help? '+icon('arrow')+'</button></div></div>';}
function guideMarkup(){return '<section class="guide" id="guide"'+(pref.guideDismissed?' hidden':'')+'><div class="guide-head"><div><p class="eyebrow">A LITTLE GUIDE</p><h2>Make the sea your own</h2></div><button id="dismiss-guide" class="quiet" type="button">Dismiss</button></div>'+guideBubble('harbor')+'<div class="guide-steps">'+GUIDE.map(x=>link(x.location,'<span class="guide-icon '+LOCATIONS[x.location].color+'">'+icon(LOCATIONS[x.location].icon)+'</span><span>'+x.label+'</span>','guide-step')).join('')+'</div></section>';}
function harbor(){
 const pins=Object.entries(MAP_PINS).map(([key,p])=>'<a class="map-pin '+LOCATIONS[key].color+'" style="--x:'+p.x+'%;--y:'+p.y+'%" href="'+routeHash(key)+'" aria-label="Visit '+LOCATIONS[key].name+'"><span class="pin-icon">'+icon(LOCATIONS[key].icon)+'</span><span class="pin-label">'+LOCATIONS[key].short+'</span></a>').join('');
 const cards=DESTINATIONS.map(key=>{const l=LOCATIONS[key];return link(key,'<span class="destination-icon '+l.color+'">'+icon(l.icon)+'</span><span><strong>'+l.name+'</strong><small>'+({dock:'Explore the shallows',workshop:unopenedCount(lagoon)?basketLabel(unopenedCount(lagoon))+' waiting':'Reveal your pearls',archive:lagoon.pearls.length?pearlLabel(lagoon.pearls.length)+' discovered':'Keep your treasures',atelier:'Craft your jewelry'}[key])+'</small></span>'+icon('arrow'),'destination-card');}).join('');
 return '<div class="hero"><div><p class="eyebrow">'+LOCATIONS.harbor.kicker+'</p><h1 id="scene-title" tabindex="-1">'+LOCATIONS.harbor.title+'</h1><p class="hero-copy">'+LOCATIONS.harbor.description+'</p></div><span class="phase-pill"><span class="phase-dot"></span> Harbor open</span></div><div class="harbor-layout"><section class="map-card" aria-label="Harbor map"><div class="map-top"><span class="map-name">The harbor</span><span>Tap a place to visit</span></div><div class="harbor-map"><img src="./game/art/harbor.svg" alt="Pastel coastal village with a dock, a shell workshop, a jewelry atelier and an archive.">'+pins+'<button id="harbor-bell" class="bell" type="button" aria-label="Tap the harbor bell">'+icon('bell')+'</button></div><div class="map-bottom"><span id="harbor-feedback" role="status">A calm little place by the sea.</span></div></section><aside class="destinations" aria-label="Destinations"><p class="eyebrow">WHERE TO?</p>'+cards+'</aside></div>'+guideMarkup();
}
function spotMarkup(s){
 const collected=s.phase==='collected',kind=s.phase==='visible'||collected?'shell':s.kind;
 const fish=kind==='fish',art=fish?'<span class="fish-facing">'+lagoonIcon(kind,s.id)+'</span>':lagoonIcon(kind);
 return '<button type="button" id="lagoon-spot-'+s.key+'" class="lagoon-spot '+kind+(fish?' '+s.id:'')+(collected?' collected':'')+'" style="--x:'+s.x+'%;--y:'+s.y+'%" aria-label="'+spotLabel(s)+'"'+(collected?' disabled':'')+'>'+art+(collected?'<span class="lagoon-collected-mark" aria-hidden="true">✓</span>':'')+'</button>';
}
function fishingScene(){
 return '<section class="fishing-card" id="fishing-card" aria-label="Harbor fishing"'+(fishingMode?'':' hidden')+'><div class="fishing-top"><div><p class="eyebrow">A QUIET MOMENT ON THE WATER</p><h2>Fishing at the harbor</h2><button type="button" id="fishing-help" class="quiet">Goma’s guide</button></div><span id="fishing-basket" class="phase-pill"></span></div><div class="fishing-water" id="fishing-water" data-phase="idle"><svg viewBox="0 0 640 270" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="640" height="270" fill="#9ed6d8"/><path d="M0 100 Q80 75 160 100 T320 100 T480 100 T640 100 V270 H0Z" fill="#65b6bd"/><path d="M0 154 Q80 136 160 154 T320 154 T480 154 T640 154 M0 210 Q100 190 200 210 T400 210 T600 210" fill="none" stroke="#d2eeea" stroke-width="4" opacity=".7"/><path d="M0 120 H145 L195 190 H0Z" fill="#b78c68" stroke="#88664e" stroke-width="3"/><path d="M0 139 H158 M0 158 H173 M40 120 V190" stroke="#88664e" stroke-width="3"/><path d="M86 133 Q120 5 310 44" fill="none" stroke="#785d4c" stroke-width="7" stroke-linecap="round"/><path class="fishing-line" d="M310 44 Q330 73 350 150" fill="none" stroke="#f8f4e8" stroke-width="2"/><g class="fishing-bobber"><ellipse cx="350" cy="172" rx="28" ry="7" fill="none" stroke="#e6f6ef" stroke-width="3" class="fishing-ripple"/><path d="M337 152 A13 13 0 0 1 363 152 L363 160 A13 13 0 0 1 337 160Z" fill="#faf3e5" stroke="#a5676b" stroke-width="2"/><path d="M337 153 H363 V160 A13 13 0 0 1 337 160Z" fill="#d9828d"/><path d="M350 139 V129" stroke="#805967" stroke-width="3"/></g></svg><div id="fishing-reward" class="fishing-reward" hidden>'+lagoonIcon('shell')+'</div></div><p id="fishing-message" role="status"></p><div class="lagoon-actions"><button type="button" id="fishing-action" class="button-primary">Cast line</button>'+link('workshop','Visit workshop','button-secondary')+'</div></section>';
}
function updateFishing(){
 const copy={idle:['Cast line','Tap to cast your line into the calm water.'],waiting:['Check bobber','Your bobber drifts gently. Tap whenever you are ready.'],bite:['Reel in','Splash! Something is on your line. It will wait for you.'],caught:['Cast again','A little oyster joins your basket!']};
 $('fishing-water').dataset.phase=fishingPhase;$('fishing-action').textContent=copy[fishingPhase][0];$('fishing-action').disabled=loading||restoring;
 $('fishing-message').textContent=copy[fishingPhase][1];$('fishing-basket').textContent=basketLabel(unopenedCount(lagoon));$('fishing-reward').hidden=fishingPhase!=='caught';
}
function lagoonScene(){
 const l=LOCATIONS.dock,n=unopenedCount(lagoon),region=diveRegion(lagoon),[jelly,...seabed]=marineVisitors(lagoon.round,region),area=DIVE_REGIONS[region],guest=occasionalVisitor(lagoon.round,region);
 return '<div class="location-top">'+link('harbor',icon('back')+' Back to harbor','back-link')+'<span class="phase-pill"><span class="phase-dot"></span> Lagoon open</span></div><div class="hero lagoon-hero"><div><p class="eyebrow">DIVE INTO SOMETHING LITTLE AND LOVELY</p><h1 id="scene-title" tabindex="-1">'+area.name+'</h1><p class="hero-copy">'+area.description+' Tap oysters or greet the local marine life.</p></div></div><div class="fishing-switch" role="group" aria-label="Gather shells"><button id="mode-dive" type="button" aria-pressed="'+(!fishingMode)+'">Dive for shells</button><button id="mode-fish" type="button" aria-pressed="'+fishingMode+'">Fish for shells</button></div>'+fishingScene()+'<div id="dive-picker" class="dive-picker"><label for="dive-region">Choose your next dive</label><select id="dive-region">'+Object.entries(DIVE_REGIONS).map(([id,r])=>'<option value="'+id+'"'+(id===region?' selected':'')+'>'+r.name+'</option>').join('')+'</select><small>Explore again starts a fresh dive in your chosen area. Your basket is shared.</small></div><div id="dive-layout" class="lagoon-layout region-'+region+'"><section class="lagoon-card" aria-label="Interactive lagoon"><div class="lagoon-stats"><span class="lagoon-counter">'+icon('shell')+' <strong id="lagoon-count">'+n+'</strong> in basket</span><span id="lagoon-remaining">'+remainingShells(lagoon)+' to find</span><span id="lagoon-dive">Dive '+lagoon.round+'</span></div><div class="lagoon-water" aria-label="Underwater exploration"><img src="./game/art/lagoon.svg" alt="" width="480" height="460"><div class="lagoon-atmosphere" aria-hidden="true"><div class="lagoon-light"></div><div class="lagoon-current far"></div><div class="lagoon-current near"></div><div class="lagoon-motes"><i style="--mx:12%;--my:18%;--md:0s;--mt:12s"></i><i style="--mx:36%;--my:27%;--md:-2s;--mt:15s"></i><i style="--mx:67%;--my:15%;--md:-4s;--mt:18s"></i><i style="--mx:83%;--my:48%;--md:-6s;--mt:21s"></i><i style="--mx:19%;--my:55%;--md:-8s;--mt:24s"></i><i style="--mx:48%;--my:43%;--md:-10s;--mt:12s"></i><i style="--mx:73%;--my:65%;--md:-12s;--mt:15s"></i><i style="--mx:9%;--my:74%;--md:-14s;--mt:18s"></i><i style="--mx:31%;--my:82%;--md:-16s;--mt:21s"></i><i style="--mx:56%;--my:72%;--md:-18s;--mt:24s"></i><i style="--mx:91%;--my:29%;--md:-20s;--mt:12s"></i><i style="--mx:62%;--my:34%;--md:-22s;--mt:15s"></i></div></div><div class="lagoon-surface-label" aria-hidden="true">'+area.name.toUpperCase()+' · TAP TO EXPLORE</div><div id="lagoon-spots" class="lagoon-spots">'+lagoon.spots.map(spotMarkup).join('')+spotMarkup(jelly)+'</div></div><div class="lagoon-seabed" aria-label="Sandy seabed">'+seabed.map(spotMarkup).join('')+'</div>'+(guest?'<div class="lagoon-encounter" aria-label="Occasional marine encounter"><span class="encounter-caption">A little visitor!</span>'+spotMarkup(guest)+'</div>':'')+'<p class="lagoon-message" id="lagoon-message" role="status">'+escapeText(lagoonMessage)+'</p><div class="lagoon-actions"><button type="button" id="new-dive" class="button-secondary">Explore again ↺</button>'+link('workshop','Visit workshop '+icon('arrow'),'button-primary')+'</div></section><aside class="lagoon-side"><section class="lagoon-basket-card"><p class="eyebrow">YOUR LITTLE BASKET</p><div class="lagoon-basket-icon">'+lagoonIcon('shell')+'</div><h2 id="lagoon-basket-title">'+basketLabel(n)+'</h2><p>Visit the Shell Workshop to open your oysters and discover what lies inside.</p><p class="session-notice">Your shells and pearls are saved on this browser when saving is available. Make a backup in the Archive.</p></section><section class="location-guide lagoon-guide" id="location-guide"'+(pref.guideDismissed?' hidden':'')+'>'+guideBubble('dock')+'</section><a class="lab-link" href="'+l.preview+'">Separate diving lab '+icon('arrow')+'</a></aside></div>';
}
function updateLagoonStats(){
 $('lagoon-count').textContent=unopenedCount(lagoon);
 $('lagoon-remaining').textContent=remainingShells(lagoon)+' to find';
 $('lagoon-dive').textContent='Dive '+lagoon.round;
 $('lagoon-basket-title').textContent=basketLabel(unopenedCount(lagoon));
 $('lagoon-message').textContent=lagoonMessage;
}
function bindLagoon(){
 const switchMode=fish=>{fishingMode=fish;$('scene-title').textContent=fish?'Fishing Dock':DIVE_REGIONS[diveRegion(lagoon)].name;$('fishing-card').hidden=!fish;$('dive-picker').hidden=fish;$('dive-layout').hidden=fish;$('mode-fish').setAttribute('aria-pressed',String(fish));$('mode-dive').setAttribute('aria-pressed',String(!fish));updateFishing();};
 $('fishing-help').addEventListener('click',()=>openTutorial('dock',$('fishing-help')));
 $('mode-dive').addEventListener('click',()=>switchMode(false));$('mode-fish').addEventListener('click',()=>switchMode(true));switchMode(fishingMode);
 $('fishing-action').addEventListener('click',()=>{
  if(loading||restoring||current!=='dock'||!fishingMode)return;
  if(fishingPhase==='idle'||fishingPhase==='caught'){fishingPhase='waiting';seaAudio.effect('bubble');}
  else if(fishingPhase==='waiting'){fishingPhase='bite';seaAudio.effect('bubble');}
  else {try{lagoon=catchFishingShell(lagoon);persist();fishingPhase='caught';seaAudio.effect('collect');updateLagoonStats();}catch(e){$('fishing-message').textContent=e.message;return;}}
  updateFishing();
 });

 for(const s of [...lagoon.spots,...marineVisitors(lagoon.round,diveRegion(lagoon)),occasionalVisitor(lagoon.round,diveRegion(lagoon))].filter(Boolean)){
  if(s.phase==='collected')continue;
  const button=$('lagoon-spot-'+s.key);
  button.addEventListener('click',e=>{
   if(restoring)return;const r=tapSpot(lagoon,s.key);const changed=r.state!==lagoon;lagoon=r.state;lagoonMessage=r.message;if(changed)persist();seaAudio.effect(r.kind==='ambient'&&s.kind==='bubble'?'bubble':r.kind);updateLagoonStats();
   if(r.kind==='collect'){
    button.disabled=true;button.className='lagoon-spot shell collected';button.setAttribute('aria-label','Collected oyster');button.innerHTML=lagoonIcon('shell')+'<span class="lagoon-collected-mark" aria-hidden="true">✓</span>';
    if(e.detail===0){const next=lagoon.spots.find(p=>p.phase==='visible'||p.phase==='hidden');(next?$('lagoon-spot-'+next.key):$('new-dive')).focus();}
   }else if(r.kind==='uncover'){button.className='lagoon-spot shell uncover';button.innerHTML=lagoonIcon('shell');button.setAttribute('aria-label','Collect oyster');}
   else if(r.kind==='ambient'){button.classList.remove('react');void button.offsetWidth;button.classList.add('react');}
  });
 }
 $('new-dive').addEventListener('click',()=>{if(restoring)return;const selected=$("dive-region").value;lagoon=startDive(lagoon,Object.hasOwn(DIVE_REGIONS,selected)?selected:diveRegion(lagoon));persist();seaAudio.effect('dive');lagoonMessage='A fresh dive awaits, with oysters in new places. Your basket is safe.';render('dock');$('new-dive').focus({preventScroll:true});});
}
function titleCase(s){return s[0].toUpperCase()+s.slice(1);}
function pearlCards(items,prefix){
 return items.map(p=>'<article class="pearl-tile"><div class="pearl-art">'+pearlSvg(p.spec,prefix+'-'+p.id)+'</div><div class="pearl-info"><span class="rarity rarity-'+p.rarity+'">'+titleCase(p.rarity)+'</span><strong>'+escapeText(p.name)+'</strong><span>'+p.spec.sizeMm+' mm · '+escapeText(OVERTONES[p.spec.overtone][0])+' overtone</span></div></article>').join('');
}
function workshopScene(){
 return '<div class="location-top">'+link('harbor',icon('back')+' Back to harbor','back-link')+'<span class="phase-pill"><span class="phase-dot"></span> Workshop open</span></div><div class="hero lagoon-hero"><div><p class="eyebrow">A SMALL SURPRISE IN EVERY SHELL</p><h1 id="scene-title" tabindex="-1">Shell Workshop</h1><p class="hero-copy">Open your oysters with three gentle taps. Every little shell has something lovely inside.</p></div></div><div class="workshop-layout"><section class="workshop-main" aria-label="Open your shells"><div class="workshop-stats"><span id="workshop-count">'+basketLabel(unopenedCount(lagoon))+'</span><span id="workshop-pearls">'+pearlLabel(lagoon.pearls.length)+'</span></div><div class="workshop-heading"><h2 id="workshop-title" tabindex="-1"></h2><span id="shell-step" class="shell-step"></span></div><button type="button" class="shell-action" id="shell-action"><span class="shell-art" id="shell-art"></span><span class="shell-tap-label" id="shell-tap-label"></span></button><p class="workshop-message" id="workshop-message" role="status"></p><div class="reveal-details" id="reveal-details"></div><div class="workshop-actions">'+link('dock','Back to lagoon','button-secondary')+'<button type="button" id="next-shell" class="button-primary">Next shell '+icon('arrow')+'</button></div></section><aside class="workshop-side"><section class="workshop-tray" aria-label="Your treasure tray"><div class="tray-heading"><div><p class="eyebrow">YOUR TREASURE TRAY</p><h2 id="tray-summary">'+pearlLabel(lagoon.pearls.length)+'</h2></div><span aria-hidden="true">✧</span></div><div class="pearl-grid" id="pearl-tray"></div><div class="tray-pages" id="tray-pages"><button type="button" class="button-secondary" id="tray-prev">Newer</button><span id="tray-page"></span><button type="button" class="button-secondary" id="tray-next">Older</button></div><p class="session-notice">Your treasure book keeps these pearls. Visit the Archive to browse, favorite, or back them up.</p></section><section class="location-guide lagoon-guide" id="location-guide"'+(pref.guideDismissed?' hidden':'')+'>'+guideBubble('workshop')+'</section>'+link('archive','Visit Pearl Archive '+icon('arrow'),'lab-link')+'<a class="lab-link" href="./diving-lab.html">Separate shell-opening lab '+icon('arrow')+'</a></aside></div>';
}
function renderTray(){
 const page=trayPage(lagoon,trayIndex);trayIndex=page.index;
 $('tray-summary').textContent=pearlLabel(lagoon.pearls.length);
 $('pearl-tray').innerHTML=page.items.length?pearlCards(page.items,'tray'):'<p class="tray-empty">Your pearls will appear here once you collect them.</p>';
 $('tray-pages').hidden=page.pages===1;
 $('tray-prev').disabled=page.index===0;$('tray-next').disabled=page.index===page.pages-1;$('tray-page').textContent=(page.index+1)+' / '+page.pages;
}
function updateWorkshop(){
 const shell=activeShell(lagoon),stage=shell?.stage,copy=STAGE_COPY[stage];
 const action=$('shell-action');
 $('workshop-count').textContent=basketLabel(unopenedCount(lagoon));$('workshop-pearls').textContent=pearlLabel(lagoon.pearls.length);
 $('workshop-title').textContent=copy?stage==='revealed'?'You found '+pearlLabel(shell.rewards.length)+'!':copy.title:'Your basket is empty';
 $('shell-step').textContent=copy?copy.step:'Find oysters';
 $('shell-art').innerHTML=workshopArt(shell);$('shell-tap-label').textContent=copy?copy.action:'Find a shell in the lagoon';
 action.setAttribute('aria-label',$('shell-tap-label').textContent);action.disabled=!shell||stage==='collected';action.className='shell-action '+(stage||'empty');
 $('workshop-message').textContent=workshopMessage||(copy?copy.message:'Visit the lagoon to collect your first oyster.');
 $('reveal-details').innerHTML=stage==='revealed'?'<p class="reveal-caption">'+titleCase(shell.shellType)+' shell'+(shell.matched?' · Matched set':'')+'</p><div class="pearl-grid reveal-grid">'+pearlCards(shell.rewards,'detail')+'</div>':'';
 $('next-shell').disabled=!nextShell(lagoon)||!!shell&&stage!=='collected';
 renderTray();
}
function bindWorkshop(){
 const selected=selectNextShell(lagoon);if(selected!==lagoon){workshopMessage='';lagoon=selected;persist();}updateWorkshop();
 $('shell-action').addEventListener('click',()=>{
  const shell=activeShell(lagoon);
  if(restoring||!shell||current!=='workshop')return;
  const r=advanceShell(lagoon,shell.id,shell.stage);const changed=r.state!==lagoon;lagoon=r.state;workshopMessage=r.message;if(changed)persist();
  if(changed)seaAudio.effect(r.kind==='reward'?'reward':shell.stage==='closed'?'crack':'reveal');
  if(r.kind==='reward')trayIndex=0;
  updateWorkshop();
  if(r.kind==='reward')($('next-shell').disabled?$('workshop-title'):$('next-shell')).focus({preventScroll:true});
 });
 $('next-shell').addEventListener('click',()=>{if(restoring)return;const next=selectNextShell(lagoon);if(next===lagoon)return;lagoon=next;persist();workshopMessage='';updateWorkshop();$('shell-action').focus({preventScroll:true});});
 $('tray-prev').addEventListener('click',()=>{trayIndex--;renderTray();});
 $('tray-next').addEventListener('click',()=>{trayIndex++;renderTray();});
}
function archiveOptions(values,all){return '<option value="">'+all+'</option>'+values.map(([value,label])=>'<option value="'+escapeText(value)+'">'+escapeText(label)+'</option>').join('');}
function archiveScene(){
 return '<div class="location-top">'+link('harbor',icon('back')+' Back to harbor','back-link')+'<span class="phase-pill"><span class="phase-dot"></span> Archive open</span></div><div class="hero"><div><p class="eyebrow">YOUR COLLECTION OF DISCOVERIES</p><h1 id="scene-title" tabindex="-1">Pearl Archive</h1><p class="hero-copy">Each little pearl has a story. Keep your favorites close and watch your collection grow.</p></div></div><div class="archive-layout"><section class="archive-main" aria-label="Pearl collection"><div class="archive-summary"><div><p class="eyebrow">YOUR TREASURES</p><h2 id="archive-count"></h2></div><div><p class="eyebrow">VARIETIES FOUND</p><h2 id="catalog-count"></h2></div><div><p class="eyebrow">FAVORITES</p><h2 id="favorite-count"></h2></div></div><div class="archive-modes"><button id="archive-collection" type="button" class="button-secondary">My pearls</button><button id="archive-catalog" type="button" class="button-secondary">Discovery catalog</button></div><div class="archive-filters"><label>Rarity<select id="archive-rarity">'+archiveOptions(RARITIES.map(r=>[r,titleCase(r)]),'All rarities')+'</select></label><label>Shape<select id="archive-shape">'+archiveOptions(Object.entries(SHAPES),'All shapes')+'</select></label><label>Color<select id="archive-color">'+archiveOptions(Object.entries(COLORS).map(([k,v])=>[k,v[0]]),'All colors')+'</select></label><label>Sort by<select id="archive-sort"><option value="newest">Newest first</option><option value="rarity">Rarest first</option><option value="size">Largest first</option><option value="name">Name A–Z</option></select></label><label class="archive-favorite-filter"><input id="archive-favorite" type="checkbox"> Favorites only</label><button id="archive-clear" type="button" class="quiet">Clear filters</button></div><p id="archive-results" class="archive-results" role="status"></p><div id="archive-grid" class="archive-grid"></div><div class="tray-pages" id="archive-pages"><button type="button" class="button-secondary" id="archive-prev">Previous</button><span id="archive-page"></span><button type="button" class="button-secondary" id="archive-next">Next</button></div><div class="archive-links">'+link('dock','Find more oysters','button-secondary')+link('workshop','Open shells','button-primary')+'</div></section><aside class="archive-side"><section class="archive-backup"><p class="eyebrow">A LITTLE SAFETY NET</p><h2>Keep a backup</h2><p>Treasure saves are local to this browser. Clearing site data or switching phones may remove access. Download a backup or copy its text to keep somewhere safe.</p><div class="archive-links"><button type="button" class="button-primary" id="backup-download">Download backup</button><button type="button" class="button-secondary" id="backup-text">Show backup text</button></div><label for="backup-input">Backup text (copy or paste)</label><textarea id="backup-input" rows="4" spellcheck="false" placeholder="Paste a backup here, or tap Show backup text."></textarea><label for="backup-file">Or choose a backup file</label><input type="file" id="backup-file" accept=".json,application/json,text/plain"><div class="archive-links"><button type="button" class="button-secondary" id="backup-validate">Validate backup</button><button type="button" class="button-secondary" id="backup-recover">Previous save</button></div><p id="backup-message" role="status" class="backup-message">Nothing is replaced until you validate and confirm a restore.</p><button type="button" class="button-primary" id="restore-confirm" disabled>Confirm restore · replace current save</button></section><section class="location-guide lagoon-guide" id="location-guide"'+(pref.guideDismissed?' hidden':'')+'>'+guideBubble('archive')+'</section><a class="lab-link" href="./collection-lab.html">Separate collection lab '+icon('arrow')+'</a></aside></div>';
}
function archiveTile(p,mode){
 const favorite=record.favorites.includes(p.id);
 return '<article class="archive-tile"><div class="archive-pearl-art">'+pearlSvg(p.spec,'archive-'+p.id)+'</div><span class="rarity rarity-'+p.rarity+'">'+titleCase(p.rarity)+'</span><strong>'+escapeText(p.name)+'</strong><span>'+p.spec.sizeMm+' mm · '+escapeText(OVERTONES[p.spec.overtone][0])+' overtone</span><span>'+escapeText(p.family.replaceAll('_',' '))+' · '+(mode==='catalog'?p.count+' collected':titleCase(pearlOwnership(record.jewelry,p.id).status))+'</span>'+(mode==='collection'?'<button type="button" class="favorite-button" id="favorite-'+p.id+'" aria-pressed="'+favorite+'" aria-label="'+(favorite?'Remove favorite':'Favorite')+' '+escapeText(p.name)+'">'+(favorite?'♥ Favorited':'♡ Favorite')+'</button>':'')+'</article>';
}
function renderArchive(){
 const view=archiveView(record,archiveFilters);archiveFilters.page=view.index;
 $('archive-count').textContent=pearlLabel(lagoon.pearls.length);$('catalog-count').textContent=record.discoveries.length+' / '+CATALOG_TOTAL;$('favorite-count').textContent=record.favorites.length;
 for(const mode of ['collection','catalog'])$('archive-'+mode).setAttribute('aria-pressed',String(archiveFilters.mode===mode));
 $('archive-results').textContent=view.total+' '+(archiveFilters.mode==='catalog'?'discovered varieties':'matching pearls')+' · '+(view.index+1)+' / '+view.pages+' pages';
 $('archive-grid').innerHTML=view.items.length?view.items.map(p=>archiveTile(p,archiveFilters.mode)).join(''):'<p class="tray-empty">'+(lagoon.pearls.length?'No matches. Try clearing your filters.':'Your discoveries will appear here after you open a shell.')+'</p>';
 $('archive-pages').hidden=view.pages===1;$('archive-prev').disabled=view.index===0;$('archive-next').disabled=view.index===view.pages-1;$('archive-page').textContent=(view.index+1)+' / '+view.pages;
 // Delegate dynamic favorite buttons via one stable grid listener.
}
function backupMessage(s){if($('backup-message'))$('backup-message').textContent=s;}
function clearCandidate(){restoreCandidate=null;backupReadSeq++;saveStatus();}
function previewRestore(saved){
 restoreCandidate=saved;backupMessage('Valid backup: '+pearlLabel(saved.state.pearls.length)+', '+basketLabel(unopenedCount(saved.state))+', dive '+saved.state.round+', '+saved.jewelry.pieces.length+' saved jewelry pieces. Confirm only if you want to replace the current save. A previous saved copy is retained when storage works.');saveStatus();
}
async function restoreSave(){
 if(!restoreCandidate||pending||restoring||loading)return;
 const candidate=restoreCandidate;
 // If a write failed or a previous database could not be read, never overwrite it.
 if(failed){backupMessage('Persistent saving is unavailable. Reload or fix browser storage before restoring. Your current data has not been replaced.');return;}
 restoring=true;saveStatus();
 try{
  const saved=await commitRecord(db,revision,candidate,{archive:true});
  adopt(saved);jewelSavedId=null;jewelSelected=null;jewelDeleteId=null;savePreferences(storage(),pref);archiveFilters={mode:'collection',rarity:'',shape:'',color:'',favorite:false,sort:'newest',page:0};restoreCandidate=null;
  if(current==='archive'){render('archive');backupMessage('Backup restored and saved. Previous save is available for recovery.');$('scene-title').focus({preventScroll:true});}
  else render(current);
 }catch(e){backupMessage('Restore failed. Your current save was not replaced. '+e.message);if(/another tab/.test(e.message)){failed=true;saveError=e.message;}}
 finally{restoring=false;saveStatus();syncRoute();}
}
function bindArchive(){
 const grid=$('archive-grid');
 grid.addEventListener('click',e=>{const button=e.target.closest?.('button.favorite-button');if(!button||restoring)return;const id=button.id.slice('favorite-'.length);const favorites=toggleFavorite(record,id);if(favorites===record.favorites)return;record={...record,favorites};persist();renderArchive();($('favorite-'+id)||$('archive-favorite')).focus({preventScroll:true});});
 for(const k of ['rarity','shape','color','sort']){const el=$('archive-'+k);el.value=archiveFilters[k];el.addEventListener('change',()=>{archiveFilters[k]=el.value;archiveFilters.page=0;renderArchive();});}
 $('archive-favorite').checked=archiveFilters.favorite;$('archive-favorite').addEventListener('change',e=>{archiveFilters.favorite=e.target.checked;archiveFilters.page=0;renderArchive();});
 for(const mode of ['collection','catalog'])$('archive-'+mode).addEventListener('click',()=>{archiveFilters.mode=mode;archiveFilters.page=0;renderArchive();});
 $('archive-clear').addEventListener('click',()=>{Object.assign(archiveFilters,{rarity:'',shape:'',color:'',favorite:false,sort:'newest',page:0});for(const k of ['rarity','shape','color','sort'])$('archive-'+k).value=archiveFilters[k];$('archive-favorite').checked=false;renderArchive();});
 $('archive-prev').addEventListener('click',()=>{archiveFilters.page--;renderArchive();});$('archive-next').addEventListener('click',()=>{archiveFilters.page++;renderArchive();});
 $('backup-text').addEventListener('click',()=>{try{$('backup-input').value=exportBackup(record);clearCandidate();$('backup-input').focus();$('backup-input').select?.();backupMessage('Backup text ready to copy.');}catch(e){backupMessage(e.message);}});
 $('backup-download').addEventListener('click',()=>{try{const text=exportBackup(record);$('backup-input').value=text;clearCandidate();const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='a-sea-we-treasure-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);backupMessage('Download requested. If your phone does not save it, copy the backup text instead.');}catch(e){backupMessage('Use Show backup text instead. '+e.message);}});
 $('backup-input').addEventListener('input',()=>{clearCandidate();backupMessage('Validate the backup before restoring.');});
 $('backup-file').addEventListener('change',async e=>{const file=e.target.files?.[0],input=$('backup-input');clearCandidate();const seq=backupReadSeq;if(!file)return;try{if(file.size>BACKUP_LIMIT)throw Error('Backup is too large.');const text=await file.text();if(current!=='archive'||$('backup-input')!==input||seq!==backupReadSeq)return;input.value=text;previewRestore(parseBackup(text));}catch(err){if(seq===backupReadSeq)backupMessage('Invalid backup. '+err.message);}finally{if(seq===backupReadSeq)e.target.value='';}});
 $('backup-validate').addEventListener('click',()=>{clearCandidate();try{previewRestore(parseBackup($('backup-input').value));}catch(e){backupMessage('Invalid backup. '+e.message);}});
 $('backup-recover').addEventListener('click',async()=>{clearCandidate();if(!db||failed){backupMessage('Previous saved copy is unavailable.');return;}const input=$('backup-input'),seq=backupReadSeq;try{const previous=await readRecord(db,'before-restore');if(current!=='archive'||$('backup-input')!==input||seq!==backupReadSeq)return;if(!previous){backupMessage('No previous restore copy yet.');return;}input.value=exportBackup(previous);previewRestore(previous);}catch(e){if(seq===backupReadSeq)backupMessage('Could not read previous save. '+e.message);}});
 $('restore-confirm').addEventListener('click',restoreSave);
 renderArchive();saveStatus();
}
let jewelSelected=null,jewelSavedId=null,jewelDeleteId=null,jewelPage=0,jewelUrl=null,jewelExportSeq=0,jewelBusy=false;
function clearJewelryExport(){
 jewelExportSeq++;if(jewelUrl){URL.revokeObjectURL(jewelUrl);jewelUrl=null;}
 if($('jewel-image-links')){$('jewel-image-links').hidden=true;$('jewel-export-status').textContent='';}
}
function jewelryMessage(message){if($('jewel-message'))$('jewel-message').textContent=message;}
function viewedDesign(){return record.jewelry.draft?.design||record.jewelry.pieces.find(p=>p.id===jewelSavedId)?.design||null;}
function renderAtelier(){
 const j=record.jewelry,draft=j.draft,d=viewedDesign(),cs=d?.components||[],map=new Map(lagoon.pearls.map(p=>[p.id,p]));
 for(const b of $('jewel-presentation').querySelectorAll('[data-presentation]'))b.setAttribute('aria-pressed',String(b.dataset.presentation===jewelBackground));
 if(!cs.some(c=>c.pearlId===jewelSelected))jewelSelected=cs[0]?.pearlId??null;
 $('jewel-title').textContent=d?.name||'Start something lovely';$('jewel-count').textContent=cs.length+' pearls';
 $('jewel-preview').dataset.presentation=jewelBackground;
 $('jewel-preview').innerHTML=d?jewelrySvg(jewelryLayout(d,lagoon.pearls),d.metal,draft?jewelSelected:null):'<p>Choose a new design or a saved piece to admire your jewelry here.</p>';
 $('jewel-strip').innerHTML=cs.map((c,i)=>'<button type="button" data-jewel-select="'+c.pearlId+'" aria-pressed="'+(c.pearlId===jewelSelected)+'" aria-label="Select '+escapeText(map.get(c.pearlId).name)+'">'+pearlSvg(map.get(c.pearlId).spec,'strip-'+i)+'<span>'+(c.attachment==='pendant'?'Pendant':i+1)+'</span></button>').join('');
 $('jewel-tools').hidden=!draft||!jewelSelected;$('jewel-pendant').hidden=d?.type!=='necklace';
 const selectedIndex=cs.findIndex(c=>c.pearlId===jewelSelected);
 $('jewel-left').disabled=selectedIndex<=0;$('jewel-right').disabled=selectedIndex===cs.length-1;
 $('jewel-start').hidden=!!draft;$('jewel-editor').hidden=!draft;$('jewel-new').disabled=loading||restoring||jewelBusy;
 $('jewel-save').disabled=!draft||!canSaveDesign(d)||jewelBusy;$('jewel-svg').disabled=$('jewel-png').disabled=!cs.length;
 if(draft){
  const t=JEWEL_TYPES[d.type],mounted=d.type==='ring'||d.type==='earrings',full=cs.length>=t.max;
  $('jewel-name').value=d.name;
  const choices=(entries,active)=>entries.map(([id,label,art])=>'<button type="button" data-jewel-choice="'+id+'" aria-pressed="'+(id===active)+'">'+art+'<span>'+label+'</span></button>').join('');
  const sketch=(type,style)=>jewelrySvg(jewelryLayout({...d,type,baseStyle:style,length:JEWEL_TYPES[type].length,components:[]},[]),d.metal).replace(/metal-p02/g,'choice-'+type+'-'+style);
  $('jewel-type-cards').innerHTML=choices(Object.entries(JEWEL_TYPES).map(([id,t])=>[id,t.label,sketch(id,t.styles[0])]),d.type);
  $('jewel-style-cards').innerHTML=choices(t.styles.map(id=>[id,BASE_STYLES[id],sketch(d.type,id).replace(/choice-/g,'style-')]),d.baseStyle);
  $('jewel-arrangement-label').hidden=mounted;
  for(const b of $('jewel-arrangement-cards').querySelectorAll('[data-jewel-arrangement]'))b.setAttribute('aria-pressed',String(b.dataset.jewelArrangement===d.arrangement));
  $('jewel-type-hint').textContent=d.type==='ring'?'A ring holds one pearl.':d.type==='earrings'?'Choose two separate pearls to make a pair. They may match or be different.':'Tap pearls to add them. Choose a layout to change how they sit.';
  $('jewel-pendant').textContent=cs.find(c=>c.pearlId===jewelSelected)?.attachment==='pendant'?'Return to strand':'Make pendant';
  if($('jewel-metal-swatches').querySelectorAll)for(const b of $('jewel-metal-swatches').querySelectorAll('[data-jewel-metal]'))b.setAttribute('aria-pressed',String(b.dataset.jewelMetal===d.metal));
  const available=lagoon.pearls.filter(p=>!cs.some(c=>c.pearlId===p.id)&&(pearlOwnership(j,p.id).status==='available'||pearlOwnership(j,p.id).pieceId===draft.pieceId));
  const pages=Math.max(1,Math.ceil(available.length/12));jewelPage=Math.max(0,Math.min(jewelPage,pages-1));
  $('jewel-inventory').innerHTML=available.slice(jewelPage*12,jewelPage*12+12).map((p,i)=>'<button type="button" data-jewel-add="'+p.id+'" '+(full?'disabled':'')+'>'+pearlSvg(p.spec,'pick-'+i)+'<strong>'+escapeText(p.name)+'</strong><span>'+p.spec.sizeMm+' mm · '+escapeText(p.rarity)+'</span><span>+ Add</span></button>').join('')||'<p>No available pearls. Find more in the lagoon and open your shells, or dismantle an old piece.</p>';
  $('jewel-page').textContent=(jewelPage+1)+' / '+pages;$('jewel-prev').disabled=jewelPage===0;$('jewel-next').disabled=jewelPage===pages-1;
 }
 $('jewel-saved').innerHTML=j.pieces.map(p=>'<article class="saved-jewel"><div class="saved-jewel-art">'+jewelrySvg(jewelryLayout(p.design,lagoon.pearls),p.design.metal).replace(/metal-p02|jewel-\d+/g,x=>p.id+'-'+x)+'</div><strong>'+escapeText(p.design.name)+'</strong><span>'+JEWEL_TYPES[p.design.type].label+' · '+p.design.components.length+' pearls</span><div class="jewel-actions"><button data-jewel-view="'+p.id+'" '+(draft?'disabled':'')+'>View</button><button data-jewel-edit="'+p.id+'" '+(draft?'disabled':'')+'>Edit</button><button data-jewel-delete="'+p.id+'" '+(draft?.pieceId===p.id?'disabled':'')+'>Dismantle</button></div></article>').join('')||'<p>No saved jewelry yet.</p>';
 $('jewel-confirm').hidden=$('jewel-confirm-delete').hidden=$('jewel-confirm-cancel').hidden=!jewelDeleteId;
 if(jewelDeleteId)$('jewel-confirm').textContent='Dismantle this piece? All its pearls will be available again.';
}
async function atelierAction(action){
 if(loading||restoring||jewelBusy)return;
 try{
  const before=record.jewelry,next=changeJewelry(before,lagoon.pearls,action);
  if(['save','delete'].includes(action.kind)&&db&&!failed){
   jewelBusy=true;restoring=true;saveStatus();await queue;
   if(failed)throw Error('Saving is unavailable. Your draft or saved piece is unchanged.');
   const saved=await commitRecord(db,revision,snapshot({...record,jewelry:next},lagoon,record.favorites,pref));
   record=saved;revision=saved.revision;
  }else{record={...record,jewelry:next};persist();}
  if(action.kind==='save')jewelSavedId=before.draft.pieceId||next.pieces.at(-1).id;
  if(action.kind==='add')jewelSelected=action.id;
  if(action.kind==='delete'){if(jewelSavedId===action.id)jewelSavedId=null;jewelDeleteId=null;}
  clearJewelryExport();
  if(current==='atelier'){renderAtelier();jewelryMessage(action.kind==='save'?(failed?'Jewelry kept for this visit only. Export a backup.':'Your jewelry is saved!'):action.kind==='delete'?'Pearls returned to your collection.':action.kind==='cancel'?'Draft canceled. Your saved designs are unchanged.':'');}
 }catch(e){if(/another tab/.test(e.message)){failed=true;saveError=e.message;}if(current==='atelier'){renderAtelier();jewelryMessage(e.message);}}
 finally{jewelBusy=false;restoring=false;saveStatus();if(current==='atelier'){$('jewel-new').disabled=loading;$('jewel-save').disabled=!canSaveDesign(record.jewelry.draft?.design);}syncRoute();}
}
async function prepareJewelry(kind){
 const d=viewedDesign();if(!d?.components.length)return;clearJewelryExport();const seq=jewelExportSeq;
 $('jewel-export-status').textContent='Preparing your image…';
 try{
  const image=makeExport(d,lagoon.pearls,{background:jewelBackground});
  const blob=kind==='png'?await pngBlob(image):svgBlob(image);
  if(current!=='atelier'||seq!==jewelExportSeq)return;
  jewelUrl=URL.createObjectURL(blob);$('jewel-image').src=jewelUrl;$('jewel-download').href=jewelUrl;$('jewel-download').download=image.filename+'.'+kind;$('jewel-open').href=jewelUrl;
  $('jewel-image-links').hidden=false;$('jewel-export-status').textContent='Your '+kind.toUpperCase()+' is ready.';
 }catch(e){if(current==='atelier'&&seq===jewelExportSeq)$('jewel-export-status').textContent=e.message;}
}
function bindAtelier(){
 if(!jewelSavedId)jewelSavedId=record.jewelry.pieces.at(-1)?.id??null;
 const on=(id,fn)=>$('jewel-'+id).addEventListener('click',fn);
 on('new',()=>atelierAction({kind:'new'}));on('save',()=>atelierAction({kind:'save'}));on('cancel',()=>atelierAction({kind:'cancel'}));
 for(const kind of ['remove','pendant'])on(kind,()=>atelierAction({kind,id:jewelSelected}));
 on('left',()=>atelierAction({kind:'move',id:jewelSelected,direction:-1}));on('right',()=>atelierAction({kind:'move',id:jewelSelected,direction:1}));
 $('jewel-name').addEventListener('change',e=>atelierAction({kind:'set',field:'name',value:e.target.value}));
 for(const [id,field] of [['type-cards','type'],['style-cards','baseStyle']])$('jewel-'+id).addEventListener('click',e=>{const value=e.target.closest?.('[data-jewel-choice]')?.dataset.jewelChoice;if(value)atelierAction({kind:'set',field,value});});
 $('jewel-arrangement-cards').addEventListener('click',e=>{const value=e.target.closest?.('[data-jewel-arrangement]')?.dataset.jewelArrangement;if(value)atelierAction({kind:'set',field:'arrangement',value});});
 $('jewel-metal-swatches').addEventListener('click',e=>{const value=e.target.closest?.('[data-jewel-metal]')?.dataset.jewelMetal;if(value)atelierAction({kind:'set',field:'metal',value});});
 $('jewel-inventory').addEventListener('click',e=>{const id=e.target.closest?.('[data-jewel-add]')?.dataset.jewelAdd;if(id)atelierAction({kind:'add',id,autoFit:true});});
 $('jewel-strip').addEventListener('click',e=>{const id=e.target.closest?.('[data-jewel-select]')?.dataset.jewelSelect;if(id){jewelSelected=id;renderAtelier();}});
 $('jewel-preview').addEventListener('click',e=>{const i=e.target.closest?.('[data-component]')?.dataset.component;if(i===undefined||!record.jewelry.draft)return;const d=viewedDesign(),ordered=[...d.components.filter(c=>c.attachment==='strand'),...d.components.filter(c=>c.attachment==='pendant')];jewelSelected=ordered[Number(i)]?.pearlId;renderAtelier();});
 $('jewel-saved').addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b)return;const {jewelView,jewelEdit,jewelDelete}=b.dataset;if(jewelView&&!record.jewelry.draft){jewelSavedId=jewelView;clearJewelryExport();renderAtelier();}if(jewelEdit)atelierAction({kind:'edit',id:jewelEdit});if(jewelDelete){jewelDeleteId=jewelDelete;renderAtelier();}});
 on('confirm-delete',()=>{if(jewelDeleteId)atelierAction({kind:'delete',id:jewelDeleteId});});on('confirm-cancel',()=>{jewelDeleteId=null;renderAtelier();});
 on('prev',()=>{jewelPage--;renderAtelier();});on('next',()=>{jewelPage++;renderAtelier();});
 on('svg',()=>prepareJewelry('svg'));on('png',()=>prepareJewelry('png'));$('jewel-presentation').addEventListener('click',e=>{const value=e.target.closest?.('[data-presentation]')?.dataset.presentation;if(!['transparent','ivory','white'].includes(value))return;jewelBackground=value;for(const b of $('jewel-presentation').querySelectorAll('[data-presentation]'))b.setAttribute('aria-pressed',String(b.dataset.presentation===value));$('jewel-preview').dataset.presentation=value;clearJewelryExport();});
 renderAtelier();
}

function render(key,focus=false){
 if($('tutorial-dialog').open){tutorialOrigin=null;$('tutorial-dialog').close();}
 clearJewelryExport();current=key;seaAudio.scene(key==='dock'?diveRegion(lagoon):null);restoreCandidate=null;backupReadSeq++;
 $('scene').innerHTML=key==='harbor'?harbor():key==='dock'?lagoonScene():key==='workshop'?workshopScene():key==='archive'?archiveScene():atelierSceneMarkup('<section class="location-guide" id="location-guide"'+(pref.guideDismissed?' hidden':'')+'>'+guideBubble('atelier')+'</section>',link('harbor',icon('back')+' Back to harbor','back-link'),link('dock','Find more pearls','button-secondary'));
 for(const a of $('world-nav').querySelectorAll('a')){
  if(a.getAttribute('href')===routeHash(key))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 document.title=key==='harbor'?'A Sea We Treasure':LOCATIONS[key].name+' · A Sea We Treasure';
 if(key==='harbor'){
  $('dismiss-guide').addEventListener('click',()=>{pref={...pref,guideDismissed:true};save();$('settings-button').focus();});
  $('harbor-bell').addEventListener('click',()=>{seaAudio.effect('bell');const b=$('harbor-bell');b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');$('harbor-feedback').textContent='A little chime drifts across the harbor. ✧';});
 }
 if(key==='dock')bindLagoon();
 if(key==='workshop')bindWorkshop();
 if(key==='archive')bindArchive();
 if(key==='atelier')bindAtelier();
 $('scene-help')?.addEventListener('click',()=>openTutorial(key,$('scene-help')));
 applyPrefs();
 if(focus){window.scrollTo(0,0);$('scene-title').focus({preventScroll:true});}
}
function renderTutorial(){
 const tutorial=getTutorial(tutorialRoute),step=stepAt(tutorialRoute,tutorialIndex);
 tutorialIndex=step.index;$('tutorial-title').textContent=tutorial.title;$('tutorial-intro').textContent=tutorial.intro;$('tutorial-name').textContent=GUIDE_NAME+' · Your guide';
 $('tutorial-progress').textContent='Step '+(step.index+1)+' of '+step.total;$('tutorial-step-title').textContent=step.title;$('tutorial-step-body').textContent=step.body;
 $('tutorial-back').disabled=step.index===0;$('tutorial-next').textContent=step.last?'Got it!':'Next';
 $('tutorial-dots').innerHTML=Array.from({length:step.total},(_,i)=>'<span'+(i===step.index?' class="active"':'')+'></span>').join('');
}
function openTutorial(route,origin){
 const dialog=$('tutorial-dialog');if(loading||restoring||dialog.open)return;
 tutorialRoute=route;tutorialIndex=0;tutorialOrigin=origin;renderTutorial();
 dialog.showModal();updateGuideImages();$('tutorial-next').focus();
}
$('tutorial-mascot').innerHTML=mascot();
$('help-button').addEventListener('click',()=>openTutorial(current||'harbor',$('help-button')));
$('tutorial-back').addEventListener('click',()=>{tutorialIndex--;renderTutorial();});
$('tutorial-next').addEventListener('click',()=>{if(stepAt(tutorialRoute,tutorialIndex).last)$('tutorial-dialog').close();else{tutorialIndex++;renderTutorial();}});
$('tutorial-skip').addEventListener('click',()=>$('tutorial-dialog').close());
$('tutorial-dialog').addEventListener('close',()=>{updateGuideImages();const origin=tutorialOrigin;tutorialOrigin=null;if(origin&&origin.isConnected!==false)origin.focus();});
function syncRoute(initial=false){
 if(loading||restoring)return;
 const next=resolveRoute(window.location.hash);
 if(window.location.hash!==routeHash(next))window.history.replaceState(null,'',routeHash(next));
 if(next!==current)render(next,!initial);
}
function setSettings(open){$('settings-panel').hidden=!open;$('settings-button').setAttribute('aria-expanded',String(open));if(open)$('motion-pref').focus();else $('settings-button').focus();}
$('settings-icon').innerHTML=icon('settings');
$('settings-button').addEventListener('click',()=>setSettings($('settings-panel').hidden));
$('close-settings').addEventListener('click',()=>setSettings(false));
$('settings-panel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setSettings(false);}});
$('motion-pref').addEventListener('change',e=>{if(restoring){applyPrefs();return;}pref={...pref,reduceMotion:e.target.checked};save();});
$('guide-pref').addEventListener('change',e=>{if(restoring){applyPrefs();return;}pref={...pref,guideDismissed:!e.target.checked};save();});
document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();$('scene-title')?.focus();});
$('sound-pref').checked=soundOn;
$('sound-pref').addEventListener('change',e=>{soundOn=e.target.checked;seaAudio.enable(soundOn);const saved=saveAudio(storage(),soundOn);const available=soundOn?seaAudio.unlock():true;$('sound-status').textContent=!available&&soundOn?'Audio is unavailable on this browser.':soundOn?'Sound enabled.':'Sound off.';if(!saved)$('sound-status').textContent+=' Applies for this visit only.';});
document.addEventListener?.('click',()=>{if(soundOn)seaAudio.unlock();},{capture:true});
function pageVisibility(visible){document.documentElement.dataset.pageHidden=String(!visible);seaAudio.visibility(visible);}
document.addEventListener?.('visibilitychange',()=>pageVisibility(!document.hidden));
window.addEventListener('pagehide',()=>pageVisibility(false));
window.addEventListener('pageshow',()=>pageVisibility(!document.hidden));
pageVisibility(!document.hidden);
navigation();window.addEventListener('hashchange',()=>syncRoute());window.addEventListener('beforeunload',e=>{if(pending||restoring){e.preventDefault();e.returnValue='';}});
const factory=dbFactory();
if(factory){$('scene').innerHTML='<p class="tray-empty">Opening your treasure book…</p>';saveStatus();initialize(factory);}
else{failed=true;saveError='Browser storage is unavailable. Your treasures last for this visit only.';loading=false;saveStatus();syncRoute(true);}

