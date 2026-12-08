import {jewelrySvg} from './jewelry-render.mjs?v=8.0.0';
import {jewelryLayout} from './jewelry-model.mjs?v=8.0.0';
const jewelExportCheck=(ok,msg)=>{if(!ok)throw Error(msg);};
const decimal=x=>Number(x.toFixed(6));
export function makeExport(d,pearls,{background='transparent',frame='fitted',resolution=1600}={}){
 const verified=d;
 jewelExportCheck(['transparent','ivory','white'].includes(background)&&['fitted','square'].includes(frame)&&[1024,1600,2048].includes(resolution),'Invalid image options.');
 // Use the same complete rendering as the editor, without any selection outline.
 let svg=jewelrySvg(jewelryLayout(verified,pearls),verified.metal,null);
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

