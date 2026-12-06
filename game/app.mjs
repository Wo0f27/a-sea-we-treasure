import {LOCATIONS,DESTINATIONS,ROUTES,MAP_PINS,GUIDE,resolveRoute,routeHash,loadPreferences,savePreferences,validatePreferences} from './world.mjs?v=3.0.0';
import {icon} from './icons.mjs?v=3.0.0';
import {GUIDE_NAME,getTutorial,stepAt,mascot,syncSticker} from './tutorial.mjs?v=3.0.0';
import {initialLagoon,remainingShells,tapSpot,startDive,spotLabel,basketLabel} from './lagoon.mjs?v=3.0.0';
import {lagoonIcon} from './lagoon-art.mjs?v=3.0.0';
import {activeShell,nextShell,selectNextShell,advanceShell,unopenedCount,pearlLabel,STAGE_COPY,trayPage} from './workshop.mjs?v=3.0.0';
import {pearlSvg} from './pearl-renderer.mjs?v=3.0.0';
import {OVERTONES} from './pearl-catalog.mjs?v=3.0.0';
import {workshopArt} from './workshop-art.mjs?v=3.0.0';
const $=id=>document.getElementById(id);
const storage=()=>{try{return window.localStorage;}catch{return null;}};
let pref=loadPreferences(storage()),current=null,tutorialRoute='harbor',tutorialIndex=0,tutorialOrigin=null;
let lagoon=initialLagoon(),lagoonMessage='Tap the oysters, sand and seaweed to see what you find.';
let workshopMessage='',trayIndex=0;
const systemMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function updateGuideImages(){for(const img of document.querySelectorAll('[data-guide-gif]')){const dialog=img.closest('dialog'),visible=!img.parentElement.closest('[hidden]')&&(!dialog||dialog.open);syncSticker(img,visible&&!pref.reduceMotion&&!systemMotion?.matches);}}
if(systemMotion?.addEventListener)systemMotion.addEventListener('change',updateGuideImages);else systemMotion?.addListener?.(updateGuideImages);
const link=(key,label,cls='')=>'<a class="'+cls+'" href="'+routeHash(key)+'">'+label+'</a>';
function save(){pref=validatePreferences(pref);const ok=savePreferences(storage(),pref);$('pref-status').textContent=ok?'Preferences saved on this browser.':'Preferences apply for this visit only.';applyPrefs();}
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
 return '<button type="button" id="lagoon-spot-'+s.key+'" class="lagoon-spot '+kind+(collected?' collected':'')+'" style="--x:'+s.x+'%;--y:'+s.y+'%" aria-label="'+spotLabel(s)+'"'+(collected?' disabled':'')+'>'+lagoonIcon(kind)+(collected?'<span class="lagoon-collected-mark" aria-hidden="true">✓</span>':'')+'</button>';
}
function lagoonScene(){
 const l=LOCATIONS.dock,n=unopenedCount(lagoon);
 return '<div class="location-top">'+link('harbor',icon('back')+' Back to harbor','back-link')+'<span class="phase-pill"><span class="phase-dot"></span> Lagoon open</span></div><div class="hero lagoon-hero"><div><p class="eyebrow">DIVE INTO SOMETHING LITTLE AND LOVELY</p><h1 id="scene-title" tabindex="-1">Shallow Lagoon</h1><p class="hero-copy">Tap the shells, uncover sandy spots, or say hello to the fish. There’s no rush.</p></div></div><div class="lagoon-layout"><section class="lagoon-card" aria-label="Interactive lagoon"><div class="lagoon-stats"><span class="lagoon-counter">'+icon('shell')+' <strong id="lagoon-count">'+n+'</strong> in basket</span><span id="lagoon-remaining">'+remainingShells(lagoon)+' to find</span><span id="lagoon-dive">Dive '+lagoon.round+'</span></div><div class="lagoon-water" aria-label="Underwater exploration"><img src="./game/art/lagoon.svg" alt="" width="480" height="460"><div class="lagoon-surface-label" aria-hidden="true">SHALLOW LAGOON · TAP TO EXPLORE</div><div id="lagoon-spots" class="lagoon-spots">'+lagoon.spots.map(spotMarkup).join('')+'</div></div><p class="lagoon-message" id="lagoon-message" role="status">'+escapeText(lagoonMessage)+'</p><div class="lagoon-actions"><button type="button" id="new-dive" class="button-secondary">Explore again ↺</button>'+link('workshop','Visit workshop '+icon('arrow'),'button-primary')+'</div></section><aside class="lagoon-side"><section class="lagoon-basket-card"><p class="eyebrow">YOUR LITTLE BASKET</p><div class="lagoon-basket-icon">'+lagoonIcon('shell')+'</div><h2 id="lagoon-basket-title">'+basketLabel(n)+'</h2><p>Visit the Shell Workshop to open your oysters and discover what lies inside.</p><p class="session-notice">For this version, shells and pearls last for this visit only. Refreshing or closing the page resets them.</p></section><section class="location-guide lagoon-guide" id="location-guide"'+(pref.guideDismissed?' hidden':'')+'>'+guideBubble('dock')+'</section><a class="lab-link" href="'+l.preview+'">Separate diving lab '+icon('arrow')+'</a></aside></div>';
}
function updateLagoonStats(){
 $('lagoon-count').textContent=unopenedCount(lagoon);
 $('lagoon-remaining').textContent=remainingShells(lagoon)+' to find';
 $('lagoon-dive').textContent='Dive '+lagoon.round;
 $('lagoon-basket-title').textContent=basketLabel(unopenedCount(lagoon));
 $('lagoon-message').textContent=lagoonMessage;
}
function bindLagoon(){
 for(const s of lagoon.spots){
  if(s.phase==='collected')continue;
  const button=$('lagoon-spot-'+s.key);
  button.addEventListener('click',e=>{
   const r=tapSpot(lagoon,s.key);lagoon=r.state;lagoonMessage=r.message;updateLagoonStats();
   if(r.kind==='collect'){
    button.disabled=true;button.className='lagoon-spot shell collected';button.setAttribute('aria-label','Collected oyster');button.innerHTML=lagoonIcon('shell')+'<span class="lagoon-collected-mark" aria-hidden="true">✓</span>';
    if(e.detail===0){const next=lagoon.spots.find(p=>p.phase==='visible'||p.phase==='hidden');(next?$('lagoon-spot-'+next.key):$('new-dive')).focus();}
   }else if(r.kind==='uncover'){button.className='lagoon-spot shell uncover';button.innerHTML=lagoonIcon('shell');button.setAttribute('aria-label','Collect oyster');}
   else if(r.kind==='ambient'){button.classList.remove('react');void button.offsetWidth;button.classList.add('react');}
  });
 }
 $('new-dive').addEventListener('click',()=>{lagoon=startDive(lagoon);lagoonMessage='A fresh little stretch of the lagoon awaits. Your basket is safe.';render('dock');$('new-dive').focus({preventScroll:true});});
}
function titleCase(s){return s[0].toUpperCase()+s.slice(1);}
function pearlCards(items,prefix){
 return items.map(p=>'<article class="pearl-tile"><div class="pearl-art">'+pearlSvg(p.spec,prefix+'-'+p.id)+'</div><div class="pearl-info"><span class="rarity rarity-'+p.rarity+'">'+titleCase(p.rarity)+'</span><strong>'+escapeText(p.name)+'</strong><span>'+p.spec.sizeMm+' mm · '+escapeText(OVERTONES[p.spec.overtone][0])+' overtone</span></div></article>').join('');
}
function workshopScene(){
 return '<div class="location-top">'+link('harbor',icon('back')+' Back to harbor','back-link')+'<span class="phase-pill"><span class="phase-dot"></span> Workshop open</span></div><div class="hero lagoon-hero"><div><p class="eyebrow">A SMALL SURPRISE IN EVERY SHELL</p><h1 id="scene-title" tabindex="-1">Shell Workshop</h1><p class="hero-copy">Open your oysters with three gentle taps. Every little shell has something lovely inside.</p></div></div><div class="workshop-layout"><section class="workshop-main" aria-label="Open your shells"><div class="workshop-stats"><span id="workshop-count">'+basketLabel(unopenedCount(lagoon))+'</span><span id="workshop-pearls">'+pearlLabel(lagoon.pearls.length)+'</span></div><div class="workshop-heading"><h2 id="workshop-title" tabindex="-1"></h2><span id="shell-step" class="shell-step"></span></div><button type="button" class="shell-action" id="shell-action"><span class="shell-art" id="shell-art"></span><span class="shell-tap-label" id="shell-tap-label"></span></button><p class="workshop-message" id="workshop-message" role="status"></p><div class="reveal-details" id="reveal-details"></div><div class="workshop-actions">'+link('dock','Back to lagoon','button-secondary')+'<button type="button" id="next-shell" class="button-primary">Next shell '+icon('arrow')+'</button></div></section><aside class="workshop-side"><section class="workshop-tray" aria-label="Your treasure tray"><div class="tray-heading"><div><p class="eyebrow">YOUR TREASURE TRAY</p><h2 id="tray-summary">'+pearlLabel(lagoon.pearls.length)+'</h2></div><span aria-hidden="true">✧</span></div><div class="pearl-grid" id="pearl-tray"></div><div class="tray-pages" id="tray-pages"><button type="button" class="button-secondary" id="tray-prev">Newer</button><span id="tray-page"></span><button type="button" class="button-secondary" id="tray-next">Older</button></div><p class="session-notice">Session-only treasures · Shells and pearls reset on refresh or tab closure. Permanent collection saves arrive in v4.</p></section><section class="location-guide lagoon-guide" id="location-guide"'+(pref.guideDismissed?' hidden':'')+'>'+guideBubble('workshop')+'</section>'+link('archive','Visit Pearl Archive '+icon('arrow'),'lab-link')+'<a class="lab-link" href="./diving-lab.html">Separate shell-opening lab '+icon('arrow')+'</a></aside></div>';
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
 const selected=selectNextShell(lagoon);if(selected!==lagoon)workshopMessage='';lagoon=selected;updateWorkshop();
 $('shell-action').addEventListener('click',()=>{
  const shell=activeShell(lagoon);
  if(!shell||current!=='workshop')return;
  const r=advanceShell(lagoon,shell.id,shell.stage);lagoon=r.state;workshopMessage=r.message;
  if(r.kind==='reward')trayIndex=0;
  updateWorkshop();
  if(r.kind==='reward')($('next-shell').disabled?$('workshop-title'):$('next-shell')).focus({preventScroll:true});
 });
 $('next-shell').addEventListener('click',()=>{const next=selectNextShell(lagoon);if(next===lagoon)return;lagoon=next;workshopMessage='';updateWorkshop();$('shell-action').focus({preventScroll:true});});
 $('tray-prev').addEventListener('click',()=>{trayIndex--;renderTray();});
 $('tray-next').addEventListener('click',()=>{trayIndex++;renderTray();});
}
function archiveSessionNote(){
 return '<div class="preview-notice"><strong>'+pearlLabel(lagoon.pearls.length)+' discovered this visit</strong><p>Your actual pearls are in the Shell Workshop treasure tray. The permanent archive is coming in v4.</p>'+link('workshop','View your treasure tray '+icon('arrow'),'button-primary')+'</div>';
}
function destination(key){
 const l=LOCATIONS[key],next=LOCATIONS[l.next];
 return '<div class="location-top">'+link('harbor',icon('back')+' Back to harbor','back-link')+'<span class="phase-pill">Planned for '+l.milestone+'</span></div><section class="location-card '+l.color+'"><div class="location-art"><img src="./game/art/'+l.art+'.svg" alt="" width="640" height="360"></div><div class="location-copy"><p class="eyebrow">'+l.kicker+'</p><h1 id="scene-title" tabindex="-1">'+l.title+'</h1><p class="location-description">'+l.description+'</p><section class="location-guide" id="location-guide"'+(pref.guideDismissed?' hidden':'')+'>'+guideBubble(key)+'</section>'+(key==='archive'?archiveSessionNote():'')+'<div class="preview-notice"><strong>'+l.name+' is part of the harbor now.</strong><p>The integrated activity is still in development. You can try the separate laboratory while we build it; its data is not part of this game.</p><a class="button-primary" href="'+l.preview+'">'+l.previewLabel+' '+icon('arrow')+'</a></div><div class="travel-actions">'+link('harbor','Return to harbor','button-secondary')+link(l.next,'Visit '+next.short+' '+icon('arrow'),'button-secondary')+'</div></div></section><p class="soft-note">No timers, no penalties. This little world is yours to explore at your own pace.</p>';
}
function render(key,focus=false){
 if($('tutorial-dialog').open){tutorialOrigin=null;$('tutorial-dialog').close();}
 current=key;
 $('scene').innerHTML=key==='harbor'?harbor():key==='dock'?lagoonScene():key==='workshop'?workshopScene():destination(key);
 for(const a of $('world-nav').querySelectorAll('a')){
  if(a.getAttribute('href')===routeHash(key))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 document.title=key==='harbor'?'A Sea We Treasure':LOCATIONS[key].name+' · A Sea We Treasure';
 if(key==='harbor'){
  $('dismiss-guide').addEventListener('click',()=>{pref={...pref,guideDismissed:true};save();$('settings-button').focus();});
  $('harbor-bell').addEventListener('click',()=>{const b=$('harbor-bell');b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');$('harbor-feedback').textContent='A little chime drifts across the harbor. ✧';});
 }
 if(key==='dock')bindLagoon();
 if(key==='workshop')bindWorkshop();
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
 const dialog=$('tutorial-dialog');if(dialog.open)return;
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
 const next=resolveRoute(window.location.hash);
 if(window.location.hash!==routeHash(next))window.history.replaceState(null,'',routeHash(next));
 if(next!==current)render(next,!initial);
}
function setSettings(open){$('settings-panel').hidden=!open;$('settings-button').setAttribute('aria-expanded',String(open));if(open)$('motion-pref').focus();else $('settings-button').focus();}
$('settings-icon').innerHTML=icon('settings');
$('settings-button').addEventListener('click',()=>setSettings($('settings-panel').hidden));
$('close-settings').addEventListener('click',()=>setSettings(false));
$('settings-panel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setSettings(false);}});
$('motion-pref').addEventListener('change',e=>{pref={...pref,reduceMotion:e.target.checked};save();});
$('guide-pref').addEventListener('change',e=>{pref={...pref,guideDismissed:!e.target.checked};save();});
document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();$('scene-title')?.focus();});
navigation();syncRoute(true);window.addEventListener('hashchange',()=>syncRoute());
