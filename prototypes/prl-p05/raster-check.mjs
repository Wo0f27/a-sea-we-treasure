import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {SAMPLES,DEFAULT_DESIGN} from '../prl-p02/catalog.mjs';
import {makeExport} from './export.mjs';
// Optional independent rasterizer (Sharp/librsvg), not a browser Canvas test.
const require=createRequire(import.meta.url);
const sharp=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'sharp'):'sharp');
const dir=process.argv[2]||'/tmp/prl-p05-raster';await mkdir(dir,{recursive:true});
const cases=[
 ['bracelet','transparent','fitted',1024,'gold',false],
 ['bracelet','ivory','square',1600,'rose',true],
 ['necklace','white','square',2048,'silver',true],
 ['necklace','transparent','fitted',1600,'gold',true]
];
for(const [type,background,frame,resolution,metal,pendant] of cases){
 const d={...DEFAULT_DESIGN,type,length:type==='bracelet'?180:300,metal,pendant,beads:[0,2,0,1,0,3,4,3,0,1,0,2].map((i,n)=>({id:'pearl-'+(n+1),name:SAMPLES[i].name,spec:{...SAMPLES[i].spec},rotation:n%2?45:0}))};
 const e=makeExport(d,{background,frame,resolution}),name=type+'-'+background+'-'+frame;
 const png=await sharp(Buffer.from(e.svg)).png().toBuffer();await writeFile(join(dir,name+'.png'),png);await writeFile(join(dir,name+'.svg'),e.svg);
 const {data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(info.width,e.width);assert.equal(info.height,e.height);
 const corners=[[0,0],[info.width-1,0],[0,info.height-1],[info.width-1,info.height-1]];
 const expected=background==='transparent'?[0,0,0,0]:background==='white'?[255,255,255,255]:[246,238,228,255];
 for(const [x,y] of corners){const offset=(y*info.width+x)*4;assert.deepEqual([...data.slice(offset,offset+4)],expected);}
 let different=0;for(let i=0;i<data.length;i+=4){if(data[i]!==expected[0]||data[i+1]!==expected[1]||data[i+2]!==expected[2]||data[i+3]!==expected[3])different++;}
 assert.ok(different>info.width*info.height*.005);
 console.log(name,e.width+' × '+e.height,'pixels; corner/background checks passed');
}
