// Editable guide dialogue. Future gameplay milestones replace preview copy here.
export const GUIDE_NAME='Pip';
export const TUTORIALS=Object.freeze({
 harbor:{greeting:'Hi! I’m Pip. Welcome to our little harbor. Want me to show you around?',title:'Let’s explore the harbor!',intro:'I’ll be here whenever you need a little help.',steps:[
  ['Choose a place','Tap a building’s marker on the harbor map, a destination card, or the navigation bar.'],
  ['Start at the dock','The Diving Dock is where the pearl adventure begins. The separate diving preview is available while the integrated lagoon is being built.'],
  ['Follow your treasures','The Shell Workshop opens shells, the Archive keeps discoveries, and the Atelier is where jewelry will be made from them.'],
  ['Explore at your own pace','There is no timer or pressure. Tap the bell for a little surprise, or return here anytime.']
 ]},
 dock:{greeting:'The sea is calling! Let’s look for oysters and see what’s hiding under the waves.',title:'Let’s go diving!',intro:'Try these steps in the separate diving preview for now.',steps:[
  ['Enter the lagoon','Tap Try the diving preview. It opens the separate practice lagoon, not the integrated game.'],
  ['Look for oysters','Tap a visible oyster to add it to your basket. Sandy mounds and seaweed might hide one too; tap once to uncover, then tap the oyster.'],
  ['Say hello to sea life','Tap fish, bubbles or the starfish for a little reaction. You don’t have to tap quickly.'],
  ['Bring your shells back','Tap Open shells when you have some, or Explore again to find more. There’s no time limit.']
 ]},
 workshop:{greeting:'Ooh, a shell! A few gentle taps might reveal something lovely.',title:'Let’s open a shell!',intro:'The opening sequence is available in the separate diving preview.',steps:[
  ['Collect a shell first','Open the diving preview and collect an oyster. Then tap Open shells.'],
  ['Loosen the shell','Tap the large shell once to loosen it. No rapid tapping is required.'],
  ['Reveal the surprise','Tap again to see the pearl or matching cluster inside.'],
  ['Keep your treasure','Tap once more to collect the pearls, then choose Next shell or return to the lagoon. This preview’s tray is session-only.']
 ]},
 archive:{greeting:'Every pearl is a little keepsake. We’ll make sure your discoveries have a home.',title:'Let’s keep your pearls!',intro:'The separate collection preview already tests browser-local saves.',steps:[
  ['Find some pearls','Open the collection preview, collect oysters and open their shells. Its own collection is separate from the game.'],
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
// Original local otter illustration; no third-party artwork or network resources.
export function mascot(){return '<svg class="pip-mascot" viewBox="0 0 150 145" aria-hidden="true"><ellipse cx="76" cy="133" rx="47" ry="8" fill="#6e8c80" opacity=".17"/><path d="M99 102q37-21 40 7-1 19-36 13" fill="#a9866d" stroke="#86634f" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="74" cy="95" rx="38" ry="41" fill="#b68d72" stroke="#8e6c55" stroke-width="2.7"/><ellipse cx="74" cy="100" rx="26" ry="29" fill="#f2d8b7"/><ellipse cx="48" cy="129" rx="18" ry="10" fill="#a88067" stroke="#8e6c55" stroke-width="2.3"/><ellipse cx="100" cy="129" rx="18" ry="10" fill="#a88067" stroke="#8e6c55" stroke-width="2.3"/><g class="guide-wave"><path d="M105 78q12-4 21-21 4-8 10-3 8 5 0 20-9 18-26 24" fill="#b68d72" stroke="#8e6c55" stroke-width="2.7" stroke-linecap="round"/><path d="M131 60l5 3m-8 3 5 4" stroke="#8e6c55" stroke-width="1.6" stroke-linecap="round"/></g><path d="M39 86q-13 8-7 21 5 7 18 1l15-12" fill="#b68d72" stroke="#8e6c55" stroke-width="2.7" stroke-linecap="round"/><circle cx="43" cy="27" r="13" fill="#b68d72" stroke="#8e6c55" stroke-width="2.7"/><circle cx="105" cy="27" r="13" fill="#b68d72" stroke="#8e6c55" stroke-width="2.7"/><circle cx="43" cy="27" r="7" fill="#e7b6a8"/><circle cx="105" cy="27" r="7" fill="#e7b6a8"/><path d="M30 49q0-36 44-36t44 36q0 31-44 33T30 49Z" fill="#bd9778" stroke="#8e6c55" stroke-width="2.7"/><ellipse cx="55" cy="57" rx="20" ry="17" fill="#f4debe"/><ellipse cx="93" cy="57" rx="20" ry="17" fill="#f4debe"/><ellipse cx="74" cy="64" rx="24" ry="14" fill="#f4debe"/><circle cx="52" cy="44" r="4.5" fill="#443d37"/><circle cx="96" cy="44" r="4.5" fill="#443d37"/><circle cx="50.7" cy="42.5" r="1.4" fill="white"/><circle cx="94.7" cy="42.5" r="1.4" fill="white"/><path d="M67 54q7-4 14 0 1 6-7 9-8-3-7-9Z" fill="#5d4940"/><path d="M74 62v4m-10 1q5 6 10 0 5 6 10 0" fill="none" stroke="#765348" stroke-width="2" stroke-linecap="round"/><ellipse cx="42" cy="58" rx="7" ry="4" fill="#dfa9a4" opacity=".75"/><ellipse cx="106" cy="58" rx="7" ry="4" fill="#dfa9a4" opacity=".75"/><path d="M74 112q-14 1-22-7-9-10 1-17 7-5 12 0 9-12 17 0 7-5 13 0 9 9 0 17-8 8-21 7Z" fill="#eac1ca" stroke="#b78c9b" stroke-width="2"/><path d="M74 112 58 92m16 20V89m0 23 16-20" stroke="#b78c9b" stroke-width="1.6" fill="none"/><circle cx="75" cy="96" r="7" fill="#fff5df" stroke="#d8c3aa" stroke-width="1.3"/><circle cx="73" cy="94" r="2" fill="white"/></svg>';}
