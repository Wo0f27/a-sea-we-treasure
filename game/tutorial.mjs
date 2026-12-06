// Editable guide dialogue. Future gameplay milestones replace preview copy here.
export const GUIDE_NAME='Goma';
export const TUTORIALS=Object.freeze({
 harbor:{greeting:'Hi! I’m Goma. Welcome to our little harbor. Want me to show you around?',title:'Let’s explore the harbor!',intro:'I’ll be here whenever you need a little help.',steps:[
  ['Choose a place','Tap a building’s marker on the harbor map, a destination card, or the navigation bar.'],
  ['Start at the dock','The Diving Dock leads straight into Shallow Lagoon. Collect oysters by tapping them.'],
  ['Follow your treasures','Visit the Shell Workshop to open oysters and collect pearls. The permanent Pearl Archive and Jewelry Atelier are coming in later updates.'],
  ['Explore at your own pace','There is no timer or pressure. Tap the bell for a little surprise, or return here anytime.']
 ]},
 dock:{greeting:'The sea is calling! Let’s look for oysters and see what’s hiding under the waves.',title:'Let’s go diving!',intro:'The lagoon is ready! Let’s find some little treasures together.',steps:[
  ['Enter the lagoon','You’re already in the lagoon. Look for the little pink oysters and curious hiding places under the water.'],
  ['Look for oysters','Tap a visible oyster to add it to your basket. Sandy mounds and seaweed might hide one too; tap once to uncover, then tap the oyster.'],
  ['Say hello to sea life','Tap fish, bubbles or the starfish for a little reaction. You don’t have to tap quickly.'],
  ['Bring your shells back','Tap Explore again to find more without losing your basket, or Visit workshop to open your shells. Shells and pearls last for this visit.']
 ]},
 workshop:{greeting:'Ooh, a shell! A few gentle taps might reveal something lovely.',title:'Let’s open a shell!',intro:'Your game basket is here! Let’s see what’s inside.',steps:[
  ['Collect a shell first','Collect oysters in Shallow Lagoon, then visit the workshop. The next unopened shell will be waiting for you.'],
  ['Loosen the shell','Tap the large shell once to loosen it. No rapid tapping is required.'],
  ['Reveal the surprise','Tap again to see the pearls inside. Some shells contain a matching set, while others contain a mix.'],
  ['Keep your treasure','Tap once more to collect the pearls, then choose Next shell or return to the lagoon. Your treasure tray is session-only for now. Permanent saves come in the next update.']
 ]},
 archive:{greeting:'Every pearl is a little keepsake. We’ll make sure your discoveries have a home.',title:'Let’s keep your pearls!',intro:'The separate collection preview already tests browser-local saves.',steps:[
  ['Find some pearls','Collect oysters in the lagoon and open them in the workshop. The full permanent archive is coming; the separate collection preview has its own data.'],
  ['Visit Collection','Tap Collection to see your pearls, their varieties and availability. Use the filter to browse.'],
  ['Try a setting','Tap Test a setting and select pearls. Saving assigns them to a test piece; returning the pearls makes them available again.'],
  ['Keep a backup','Download a backup or show its JSON text. Validate and restore only if you want to replace that preview’s local save.']
 ]},
 atelier:{greeting:'My favorite part! Let’s turn those lovely pearls into something you can keep.',title:'Let’s make jewelry!',intro:'The separate atelier preview lets you practice with sample pearls.',steps:[
  ['Pick your base','Tap Try the jewelry preview, then Base to choose a bracelet or necklace and a metal finish.'],
  ['Add and arrange pearls','In Pearls, tap a sample to add it. Select a pearl on the preview or strip to replace, move, rotate or remove it.'],
  ['Fine-tune your design','Arrange adjusts the length, gap and spacing. Undo and redo let you experiment without losing your previous design.'],
  ['Keep your creation','In Export, prepare a PNG or SVG, then choose Download image or Open image. Download design keeps an editable file, separate from a picture.']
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
