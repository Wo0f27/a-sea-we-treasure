import {LOCATIONS,DESTINATIONS,ROUTES,MAP_PINS,GUIDE,resolveRoute,routeHash,loadPreferences,savePreferences,validatePreferences} from './world.mjs';
import {icon} from './icons.mjs';
const $=id=>document.getElementById(id);
const storage=()=>{try{return window.localStorage;}catch{return null;}};
let pref=loadPreferences(storage()),current=null;
const link=(key,label,cls='')=>'<a class="'+cls+'" href="'+routeHash(key)+'">'+label+'</a>';
function save(){pref=validatePreferences(pref);const ok=savePreferences(storage(),pref);$('pref-status').textContent=ok?'Preferences saved on this browser.':'Preferences apply for this visit only.';applyPrefs();}
function applyPrefs(){document.documentElement.dataset.reduceMotion=String(pref.reduceMotion);$('motion-pref').checked=pref.reduceMotion;$('guide-pref').checked=!pref.guideDismissed;const guide=$('guide');if(guide)guide.hidden=pref.guideDismissed;}
function navigation(){
 $('world-nav').innerHTML=ROUTES.map(key=>link(key,icon(LOCATIONS[key].icon)+'<span>'+LOCATIONS[key].short+'</span>','nav-item')).join('');
}
function guideMarkup(){return '<section class="guide" id="guide"'+(pref.guideDismissed?' hidden':'')+'><div class="guide-head"><div><p class="eyebrow">A LITTLE GUIDE</p><h2>Make the sea your own</h2></div><button id="dismiss-guide" class="quiet" type="button">Dismiss</button></div><div class="guide-steps">'+GUIDE.map(x=>link(x.location,'<span class="guide-icon '+LOCATIONS[x.location].color+'">'+icon(LOCATIONS[x.location].icon)+'</span><span>'+x.label+'</span>','guide-step')).join('')+'</div><p>There is no rush. Each location will gain its own activities as this little world grows.</p></section>';}
function harbor(){
 const pins=Object.entries(MAP_PINS).map(([key,p])=>'<a class="map-pin '+LOCATIONS[key].color+'" style="--x:'+p.x+'%;--y:'+p.y+'%" href="'+routeHash(key)+'" aria-label="Visit '+LOCATIONS[key].name+'"><span class="pin-icon">'+icon(LOCATIONS[key].icon)+'</span><span class="pin-label">'+LOCATIONS[key].short+'</span></a>').join('');
 const cards=DESTINATIONS.map(key=>{const l=LOCATIONS[key];return link(key,'<span class="destination-icon '+l.color+'">'+icon(l.icon)+'</span><span><strong>'+l.name+'</strong><small>'+({dock:'Explore the shallows',workshop:'Reveal your pearls',archive:'Keep your treasures',atelier:'Craft your jewelry'}[key])+'</small></span>'+icon('arrow'),'destination-card');}).join('');
 return '<div class="hero"><div><p class="eyebrow">'+LOCATIONS.harbor.kicker+'</p><h1 id="scene-title" tabindex="-1">'+LOCATIONS.harbor.title+'</h1><p class="hero-copy">'+LOCATIONS.harbor.description+'</p></div><span class="phase-pill"><span class="phase-dot"></span> Harbor open</span></div><div class="harbor-layout"><section class="map-card" aria-label="Harbor map"><div class="map-top"><span class="map-name">The harbor</span><span>Tap a place to visit</span></div><div class="harbor-map"><img src="./game/art/harbor.svg" alt="Pastel coastal village with a dock, a shell workshop, a jewelry atelier and an archive.">'+pins+'<button id="harbor-bell" class="bell" type="button" aria-label="Tap the harbor bell">'+icon('bell')+'</button></div><div class="map-bottom"><span id="harbor-feedback" role="status">A calm little place by the sea.</span></div></section><aside class="destinations" aria-label="Destinations"><p class="eyebrow">WHERE TO?</p>'+cards+'</aside></div>'+guideMarkup();
}
function destination(key){
 const l=LOCATIONS[key],next=LOCATIONS[l.next];
 return '<div class="location-top">'+link('harbor',icon('back')+' Back to harbor','back-link')+'<span class="phase-pill">Planned for '+l.milestone+'</span></div><section class="location-card '+l.color+'"><div class="location-art"><img src="./game/art/'+l.art+'.svg" alt="" width="640" height="360"></div><div class="location-copy"><p class="eyebrow">'+l.kicker+'</p><h1 id="scene-title" tabindex="-1">'+l.title+'</h1><p class="location-description">'+l.description+'</p><div class="preview-notice"><strong>'+l.name+' is part of the harbor now.</strong><p>The integrated activity is still in development. You can try the separate laboratory while we build it; its data is not part of this game.</p><a class="button-primary" href="'+l.preview+'">'+l.previewLabel+' '+icon('arrow')+'</a></div><div class="travel-actions">'+link('harbor','Return to harbor','button-secondary')+link(l.next,'Visit '+next.short+' '+icon('arrow'),'button-secondary')+'</div></div></section><p class="soft-note">No timers, no penalties. This little world is yours to explore at your own pace.</p>';
}
function render(key,focus=false){
 current=key;
 $('scene').innerHTML=key==='harbor'?harbor():destination(key);
 for(const a of $('world-nav').querySelectorAll('a')){
  if(a.getAttribute('href')===routeHash(key))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 document.title=key==='harbor'?'A Sea We Treasure':LOCATIONS[key].name+' · A Sea We Treasure';
 if(key==='harbor'){
  $('dismiss-guide').addEventListener('click',()=>{pref={...pref,guideDismissed:true};save();$('settings-button').focus();});
  $('harbor-bell').addEventListener('click',()=>{const b=$('harbor-bell');b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');$('harbor-feedback').textContent='A little chime drifts across the harbor. ✧';});
 }
 applyPrefs();
 if(focus){window.scrollTo(0,0);$('scene-title').focus({preventScroll:true});}
}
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
