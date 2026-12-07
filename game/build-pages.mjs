import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
export const LIVE_FILES=['index.html','game/app.mjs','game/audio.mjs','game/icons.mjs','game/world.mjs','game/tutorial.mjs','game/lagoon.mjs','game/pearl-catalog.mjs','game/pearl-renderer.mjs','game/pearl-generator.mjs','game/workshop.mjs','game/collection.mjs','game/jewelry-geometry.mjs','game/jewelry-model.mjs','game/jewelry-render.mjs','game/jewelry-export.mjs','game/atelier-ui.mjs','game/save-store.mjs','game/workshop-art.mjs','game/lagoon-art.mjs','game/art/lagoon.svg','game/style.css','game/art/harbor.svg','game/art/dock.svg','game/art/workshop.svg','game/art/archive.svg','game/art/atelier.svg'];
export const REVIEW_LABS={'pearl-lab.html':'prl-p01','jewelry-lab.html':'prl-p02','diving-lab.html':'prl-p03','collection-lab.html':'prl-p04','atelier-lab.html':'prl-p05'};
export async function buildPages(destination){
 const out=resolve(destination);if(out===resolve(root))throw Error('Choose a separate output directory.');
 await mkdir(join(out,'game','art'),{recursive:true});
 for(const path of LIVE_FILES)await copyFile(join(root,path),join(out,path));
 for(const [filename,prototype] of Object.entries(REVIEW_LABS)){
  const html=await readFile(join(root,'prototypes',prototype,'preview.html'),'utf8');
  await writeFile(join(out,filename),html.replace('href="../prl-p01/preview.html"','href="./pearl-lab.html"'));
 }
 await writeFile(join(out,'.nojekyll'),'');
 return [...LIVE_FILES,...Object.keys(REVIEW_LABS),'.nojekyll'];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)console.log('Review build:',await buildPages(process.argv[2]||join(root,'dist')));
