// Editable guide dialogue. Future gameplay milestones replace preview copy here.
export const GUIDE_NAME='Goma';
export const TUTORIALS=Object.freeze({
 harbor:{greeting:'Hi! I’m Goma. Welcome to our little harbor. Want me to show you around?',title:'Let’s explore the harbor!',intro:'I’ll be here whenever you need a little help.',steps:[
  ['Choose a place','Tap a building’s marker on the harbor map, a destination card, or the navigation bar.'],
  ['Start at the dock','The Diving Dock leads straight into Shallow Lagoon. Collect oysters by tapping them.'],
  ['Follow your treasures','Visit the Shell Workshop to open oysters and collect pearls. Visit the Pearl Archive to keep and browse your finds. The Jewelry Atelier is coming next.'],
  ['Explore at your own pace','There is no timer or pressure. Tap the bell for a little surprise, or return here anytime.']
 ]},
 dock:{greeting:'The sea is calling! Let’s look for oysters and see what’s hiding under the waves.',title:'Let’s go diving!',intro:'The lagoon is ready! Let’s find some little treasures together.',steps:[
  ['Enter the lagoon','You’re already in the lagoon. Look for the little pink oysters and curious hiding places under the water.'],
  ['Look for oysters','Tap a visible oyster to add it to your basket. Sandy mounds and seaweed might hide one too; tap once to uncover, then tap the oyster.'],
  ['Say hello to sea life','Tap a fish for a dart and bubbles, the jellyfish for a gentle glow, or the crab on the seabed for a little wave. Brush seaweed, coral, pebbles and anemones for little surprises. Choose a diving area before tapping Explore again. Occasionally a friendly visitor appears on a new dive; tap it to say hello. Starfish and bubbles still react, too! Use Reduce motion in Settings for still creatures.'],
  ['Bring your shells back','Tap Fish for shells at the dock to cast, check your bobber, then reel in a shell. No hurry! Switch back to diving whenever you like, or Visit workshop to open your shells. Your shells and pearls save on this browser when storage is available.']
 ]},
 workshop:{greeting:'Ooh, a shell! A few gentle taps might reveal something lovely.',title:'Let’s open a shell!',intro:'Your game basket is here! Let’s see what’s inside.',steps:[
  ['Collect a shell first','Collect oysters in Shallow Lagoon, then visit the workshop. The next unopened shell will be waiting for you.'],
  ['Loosen the shell','Tap the large shell once to loosen it. No rapid tapping is required.'],
  ['Reveal the surprise','Tap again to see the pearls inside. Some shells contain a matching set, while others contain a mix.'],
  ['Keep your treasure','Tap once more to collect the pearls, then choose Next shell or return to the lagoon. Your pearl collection saves on this browser. Visit the Archive to browse or back it up.']
 ]},
 archive:{greeting:'Every pearl is a little keepsake. We’ll make sure your discoveries have a home.',title:'Let’s keep your pearls!',intro:'This is your real treasure book. Let’s see what you’ve discovered!',steps:[
  ['Find some pearls','Collect oysters in the lagoon and open them in the workshop. Your collected pearls appear here automatically.'],
  ['Visit Collection','Tap My pearls to browse each specimen. Filter by rarity, shape or color, or sort by size and rarity.'],
  ['Discover and favorite','Tap the heart on any pearl to favorite it. Discovery catalog groups the varieties you have found.'],
  ['Keep a backup','Download a backup or show its JSON text. Validate a backup before confirming restore. Your previous saved copy stays available for recovery.']
 ]},
 atelier:{greeting:'My favorite part! Let’s turn those lovely pearls into something you can keep.',title:'Let’s make jewelry!',intro:'Your collected pearls are yours to turn into jewelry.',steps:[
  ['Pick your base','Start a new design, then choose a bracelet, necklace, anklet, ring or earring pair, a base style and metal finish.'],
  ['Add and arrange pearls','Tap an available collected pearl to add it. Select a pearl on the preview or strip to move or remove it.'],
  ['Choose a layout','Tap an arrangement card for a different look. Rings hold one pearl; earrings need two. Save jewelry to keep the piece; canceling a draft leaves any saved piece unchanged.'],
  ['Keep your creation','Prepare a PNG or SVG, then choose Download image or Open image. Saved pieces can be edited; the Archive backup includes your jewelry.']
 ]}
});
export function getTutorial(route){return Object.hasOwn(TUTORIALS,route)?TUTORIALS[route]:TUTORIALS.harbor;}
export function stepAt(route,index){const steps=getTutorial(route).steps;const i=Number.isInteger(index)?Math.max(0,Math.min(index,steps.length-1)):0;return {index:i,total:steps.length,title:steps[i][0],body:steps[i][1],last:i===steps.length-1};}
// Published sticker reference only; no GIF bytes copied into the repository.
export const GOMA_GIF='https://media.tenor.com/eXLVq-pnRHIAAAAj/peach-goma-peach-and-goma.gif';
export const GOMA_SOURCE='https://tenor.com/view/peach-goma-peach-and-goma-peach-cat-goma-ok-gif-26865012';
export function mascot(){return '<span class="guide-mascot-fallback" aria-hidden="true">✧</span><img class="guide-sticker" data-guide-gif width="498" height="462" alt="" decoding="async" referrerpolicy="no-referrer" hidden>';}
export function syncSticker(img,enabled){
 const fallback=img.parentElement.querySelector('.guide-mascot-fallback');
 const hide=()=>{img.hidden=true;if(fallback)fallback.hidden=false;};
 if(!img.dataset.bound){
  img.dataset.bound='true';
  img.addEventListener('load',()=>{if(img.getAttribute('src')!==GOMA_GIF)return;img.dataset.state='loaded';img.hidden=false;if(fallback)fallback.hidden=true;});
  img.addEventListener('error',()=>{if(img.getAttribute('src')!==GOMA_GIF)return;img.dataset.state='failed';hide();});
 }
 if(!enabled){img.removeAttribute('src');img.dataset.state='idle';hide();return;}
 if(img.dataset.state==='loading'||img.dataset.state==='loaded'||img.dataset.state==='failed')return;
 hide();img.dataset.state='loading';img.setAttribute('src',GOMA_GIF);
}

