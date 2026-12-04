import {validateSpec} from '../prl-p01/renderer.mjs';
import {MATERIALS,SAMPLES} from '../prl-p02/catalog.mjs';
import {layoutJewelry} from '../prl-p02/geometry.mjs';
import {jewelrySvg} from '../prl-p02/render.mjs';
const check=(ok,msg)=>{if(!ok)throw new Error(msg);};
const fields=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k));
export function calculate(d){
 return layoutJewelry({...d,pendant:d.pendant?{id:'pendant',name:SAMPLES[1].name,spec:{...SAMPLES[1].spec},rotation:0}:null});
}
export function validateDesign(raw){
 check(fields(raw,['type','length','gap','arrangement','metal','pendant','beads']),'Unexpected design fields.');
 check(['bracelet','necklace'].includes(raw.type)&&['spread','cluster'].includes(raw.arrangement)&&Object.hasOwn(MATERIALS,raw.metal)&&typeof raw.pendant==='boolean','Invalid base or material.');
 check(Number.isInteger(raw.length)&&raw.length>=100&&raw.length<=480&&raw.length%5===0&&Number.isFinite(raw.gap)&&raw.gap>=0&&raw.gap<=5&&Number.isInteger(raw.gap*4),'Invalid length or gap.');
 check(Array.isArray(raw.beads)&&raw.beads.length<=80,'Invalid strand.');
 const ids=new Set();
 for(const b of raw.beads){
  check(fields(b,['id','name','spec','rotation']),'Invalid component fields.');
  check(typeof b.id==='string'&&/^pearl-[1-9]\d{0,8}$/.test(b.id)&&!ids.has(b.id),'Duplicate or invalid pearl ID.');
  ids.add(b.id);check(typeof b.name==='string'&&b.name.length>0&&b.name.length<=64&&!/[\x00-\x1f\x7f]/.test(b.name),'Invalid pearl name.');
  check(Number.isInteger(b.rotation)&&b.rotation>=0&&b.rotation<360&&b.rotation%45===0,'Invalid rotation.');
  check(fields(b.spec,['bodyColor','overtone','shape','sizeMm','luster','surface','visualSeed']),'Invalid specimen fields.');
  validateSpec(b.spec);
 }
 const layout=calculate(raw);check(layout.ok,layout.reason);return structuredClone(raw);
}
export function designJSON(d){return JSON.stringify({format:'a-sea-we-treasure-p05-design',version:1,design:validateDesign(d)},null,2);}
export function readDesign(text){
 check(typeof text==='string'&&text.length<=500000,'Design file too large.');
 const file=JSON.parse(text);check(fields(file,['format','version','design'])&&file.format==='a-sea-we-treasure-p05-design'&&file.version===1,'Unsupported design file.');
 return validateDesign(file.design);
}
const decimal=x=>Number(x.toFixed(6));
export function makeExport(d,{background='transparent',frame='fitted',resolution=1600}={}){
 const verified=validateDesign(d);
 check(['transparent','ivory','white'].includes(background)&&['fitted','square'].includes(frame)&&[1024,1600,2048].includes(resolution),'Invalid image options.');
 // Use the same complete rendering as the editor, without any selection outline.
 let svg=jewelrySvg(calculate(verified),verified.metal,null);
 let [x,y,w,h]=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
 if(frame==='square'){const size=Math.max(w,h);x-=(size-w)/2;y-=(size-h)/2;w=h=size;}
 const factor=resolution/Math.max(w,h),width=Math.max(1,Math.round(w*factor)),height=Math.max(1,Math.round(h*factor));
 const box=[x,y,w,h].map(decimal).join(' ');
 svg=svg.replace(/viewBox="[^"]+"/,'viewBox="'+box+'" width="'+width+'" height="'+height+'" preserveAspectRatio="xMidYMid meet"');
 // Paint the full viewport even when pixel rounding produces a fractional letterbox.
 if(background!=='transparent')svg=svg.replace(/(<svg[^>]*>)/,'$1<rect x="'+decimal(x-w)+'" y="'+decimal(y-h)+'" width="'+decimal(w*3)+'" height="'+decimal(h*3)+'" fill="'+(background==='white'?'#ffffff':'#f6eee4')+'"/>');
 svg=svg.replace(/ data-component="\d+"/g,'');
 return {svg,width,height,filename:'a-sea-we-treasure-'+verified.type};
}
export function svgBlob(image){return new Blob([image.svg],{type:'image/svg+xml;charset=utf-8'});}
export async function pngBlob(image,env=globalThis){
 const url=env.URL.createObjectURL(svgBlob(image));let canvas;
 try{
  const img=new env.Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('SVG image could not be decoded. Try SVG instead.'));img.src=url;});
  canvas=env.document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable. Try SVG instead.');
  ctx.drawImage(img,0,0,image.width,image.height);
  return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG encoding failed. Try SVG instead.')),'image/png'));
 }finally{env.URL.revokeObjectURL(url);if(canvas){canvas.width=0;canvas.height=0;}}
}
