// Original P03 artwork, adapted independently for the integrated lagoon.
const shellShape='<path d="M50 76C35 81 7 63 6 43C2 28 15 19 26 22C30 8 44 8 50 18C58 8 72 8 76 22C90 18 99 32 94 47C91 65 65 82 50 76Z" fill="#dcc0b1" stroke="#aa847e" stroke-width="2"/><path d="M50 76L24 30M50 76L39 20M50 76L50 19M50 76L63 20M50 76L79 30" fill="none" stroke="#a47f82" stroke-width="2" opacity=".52"/><path d="M47 72L27 32M53 72L74 32" stroke="#fff3df" stroke-width="2.4" opacity=".7" fill="none"/><path d="M50 76C31 76 21 69 15 60C32 66 42 68 50 68C61 68 74 65 86 60C75 73 64 78 50 76Z" fill="#c79e95"/>';
export function lagoonIcon(kind,variant){
 let content='';
 if(kind==='shell')content=shellShape;
 if(kind==='sand')content='<ellipse cx="50" cy="71" rx="44" ry="13" fill="#937e60" opacity=".18"/><path d="M5 69Q13 57 22 52Q50 18 78 52Q87 57 95 69Q50 83 5 69Z" fill="#d7c39e" stroke="#c1ac85" stroke-width="2"/><path d="M22 56Q50 29 78 56" fill="none" stroke="#f3dfb6" stroke-width="3" opacity=".8"/><circle cx="36" cy="62" r="2" fill="#b39e7d"/><circle cx="64" cy="66" r="2" fill="#b39e7d"/>';
 if(kind==='weed')content='<path d="M50 89Q25 65 42 12Q60 50 50 89M50 89Q71 60 77 25Q94 47 50 89M50 89Q28 78 17 50Q37 48 50 89" fill="#6fa99a" stroke="#4f8c85" stroke-width="2"/><path d="M49 86Q44 47 44 23M52 86Q64 54 74 38" stroke="#b1d7b3" stroke-width="2" fill="none"/>';
 if(kind==='fish'){
  const [body,tail,edge,mark]=variant==='fish-b'?['#b5dcd9','#7dbdc3','#669ba7','#739fb0']:['#efd0a0','#e5b28e','#d8a77b','#cf9a73'];
  content='<g class="fish-tail"><path d="M72 47L96 27L91 67Z" fill="'+tail+'" stroke="'+edge+'" stroke-width="1.5"/></g><ellipse cx="47" cy="47" rx="32" ry="19" fill="'+body+'" stroke="'+edge+'" stroke-width="2"/><path d="M49 31Q63 46 50 63M61 32Q71 47 62 60" stroke="'+mark+'" stroke-width="3" fill="none"/><path d="M38 44Q52 38 54 52Q43 55 38 44" fill="'+tail+'"/><circle cx="28" cy="43" r="3" fill="#324f59"/><circle cx="27.2" cy="42.2" r="1" fill="white"/>';
 }
 if(kind==='bubble')content='<circle cx="34" cy="64" r="17" fill="#eaffff" fill-opacity=".14" stroke="#eaffff" stroke-opacity=".8" stroke-width="2"/><circle cx="65" cy="32" r="21" fill="#f0ffff" fill-opacity=".12" stroke="#eaffff" stroke-opacity=".88" stroke-width="2"/><path d="M52 25Q54 16 62 16M25 59Q26 53 32 51" stroke="white" stroke-width="3" stroke-linecap="round" opacity=".75" fill="none"/>';
 if(kind==='star')content='<path d="M50 9Q56 15 61 36L86 33Q96 33 89 42L72 60L82 84Q84 94 74 87L50 72L25 87Q15 94 18 83L28 60L10 42Q4 33 14 33L39 36Q45 13 50 9Z" fill="#eea999" stroke="#d58d7f" stroke-width="2"/><circle cx="43" cy="50" r="3" fill="#ffe0cd"/><circle cx="60" cy="65" r="2.5" fill="#ffe0cd"/>';
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+content+'</svg>';
}
