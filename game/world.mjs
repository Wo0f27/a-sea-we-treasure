// Editable location copy and navigation; exploration state lives in lagoon.mjs.
export const LOCATIONS=Object.freeze({
 harbor:{name:'Seaglass Harbor',short:'Harbor',icon:'anchor',kicker:'YOUR LITTLE COASTAL HAVEN',title:'A sea full of little treasures.',description:'Take things slowly. Follow the shore, look for pearls, and make something beautiful with the discoveries that are yours.',milestone:'v1.0',next:'dock',color:'seafoam'},
 dock:{name:'Diving Dock',short:'Dive',icon:'wave',kicker:'WHERE DISCOVERIES BEGIN',title:'Beneath the gentle waves',description:'The Shallow Lagoon is just beyond the dock. Explore the seabed, tap oysters and investigate curious little hiding places at your own pace.',milestone:'v2',available:true,next:'workshop',color:'blue',preview:'./diving-lab.html',previewLabel:'Try the diving preview',art:'dock'},
 workshop:{name:'Shell Workshop',short:'Shells',icon:'shell',kicker:'A SMALL SURPRISE IN EVERY SHELL',title:'Open something wonderful',description:'Bring your shells here. A few gentle taps will loosen them, reveal their treasures and let you collect every pearl you find.',milestone:'v3',available:true,next:'archive',color:'pink',preview:'./diving-lab.html',previewLabel:'Try the shell-opening preview',art:'workshop'},
 archive:{name:'Pearl Archive',short:'Archive',icon:'book',kicker:'YOUR COLLECTION OF DISCOVERIES',title:'Every pearl has a place',description:'Your treasure book keeps the pearls you discover and record their colors, shapes, sizes and other lovely little details.',milestone:'v4',available:true,next:'atelier',color:'lilac',preview:'./collection-lab.html',previewLabel:'Try the collection preview',art:'archive'},
 atelier:{name:'Jewelry Atelier',short:'Jewelry',icon:'jewel',kicker:'MADE WITH YOUR OWN TREASURES',title:'Make something yours',description:'Arrange the pearls you have collected into a bracelet, necklace, anklet, ring or earring pair. Choose a finish, bring your design to life and keep an image of your creation.',milestone:'v5',available:true,next:'dock',color:'gold',preview:'./atelier-lab.html',previewLabel:'Try the jewelry preview',art:'atelier'}
});
export const DESTINATIONS=['dock','workshop','archive','atelier'];
export const ROUTES=['harbor',...DESTINATIONS];
export const MAP_PINS={dock:{x:24,y:74},workshop:{x:42,y:43},atelier:{x:75,y:41},archive:{x:74,y:77}};
export const GUIDE=[{location:'dock',label:'Find shells'},{location:'workshop',label:'Open them'},{location:'archive',label:'Keep pearls'},{location:'atelier',label:'Make jewelry'}];
export function resolveRoute(hash){
 const raw=typeof hash==='string'?hash.replace(/^#/,''):'';
 return Object.hasOwn(LOCATIONS,raw)?raw:'harbor';
}
export function routeHash(key){if(!Object.hasOwn(LOCATIONS,key))throw Error('Unknown destination');return '#'+key;}
export function validatePreferences(raw){
 return {version:1,guideDismissed:raw?.version===1&&raw.guideDismissed===true,reduceMotion:raw?.version===1&&raw.reduceMotion===true};
}
export const PREF_KEY='a-sea-we-treasure-v1-preferences';
export function loadPreferences(storage){try{return validatePreferences(JSON.parse(storage.getItem(PREF_KEY)||'null'));}catch{return validatePreferences(null);}}
export function savePreferences(storage,prefs){try{storage.setItem(PREF_KEY,JSON.stringify(validatePreferences(prefs)));return true;}catch{return false;}}
