import {pearlSvg} from '../prl-p01/renderer.mjs';
import {MATERIALS} from './catalog.mjs';
const num=x=>Number(x.toFixed(3));
const coords=p=>num(p.x)+' '+num(p.y);
export function jewelrySvg(result,metal,selected=null){
 if(!result.ok)throw Error('Cannot render infeasible design');
 const {path,placed,attachment,closure}=result, m=MATERIALS[metal];
 if(!m)throw new Error('Invalid metal');
 const all=attachment?[...placed,attachment]:placed;
 const xs=[...path.points.map(p=>p.x),...all.flatMap(p=>[p.x-p.radius,p.x+p.radius])],ys=[...path.points.map(p=>p.y),...all.flatMap(p=>[p.y-p.radius,p.y+p.radius])];
 const minX=Math.min(...xs)-8,maxX=Math.max(...xs)+8,minY=Math.min(...ys)-9,maxY=Math.max(...ys)+9;
 const bounds=[minX,minY,maxX-minX,maxY-minY].map(num).join(' ');
 const chain='M'+path.points.filter((_,i)=>i%4===0).map(coords).join(' L');
 const parts=[];
 if(attachment){const p=attachment;parts.push('<path d="M'+coords(p.anchor)+' L'+num(p.x)+' '+num(p.y-p.spec.sizeMm*.47)+'" stroke="'+m[1]+'" stroke-width="1.25" stroke-linecap="round"/>','<circle cx="'+num(p.anchor.x)+'" cy="'+num(p.anchor.y+1.1)+'" r="1.6" fill="none" stroke="'+m[3]+'" stroke-width=".7"/>');}
 if(closure)parts.push('<rect x="'+num(closure.x-3)+'" y="'+num(closure.y-1.7)+'" width="6" height="3.4" rx="1.7" fill="url(#metal-p02)" stroke="'+m[3]+'" stroke-width=".35"/>');
 for(let i=0;i<all.length;i++){
   const p=all[i],size=p.spec.sizeMm,svg=pearlSvg(p.spec,'jewel-'+i).replace('<svg ','<svg x="'+num(-size/2)+'" y="'+num(-size/2)+'" width="'+num(size)+'" height="'+num(size)+'" ');
   const rotation=p.rotation??0,active=p.id===selected;
   parts.push('<g transform="translate('+coords(p)+')" data-component="'+i+'" role="img" aria-label="Pearl '+(i+1)+'">'+(active?'<circle r="'+num(p.radius+1.15)+'" fill="none" stroke="#408b82" stroke-width=".5" stroke-dasharray="1.5 1.1"/>':'')+'<ellipse cy="'+num(size*.14)+'" rx="'+num(size*.45)+'" ry="'+num(size*.40)+'" fill="#554c46" opacity=".12"/><g transform="rotate('+num(rotation)+')">'+svg+'</g><circle r="'+num(Math.max(p.radius,2.5))+'" fill="transparent"/></g>');
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+bounds+'" role="img" aria-label="'+path.type+' preview"><defs><linearGradient id="metal-p02" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+m[3]+'"/><stop offset=".36" stop-color="'+m[2]+'"/><stop offset=".64" stop-color="'+m[1]+'"/><stop offset="1" stop-color="'+m[3]+'"/></linearGradient></defs><path d="'+chain+'" stroke="url(#metal-p02)" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="'+chain+'" stroke="'+m[2]+'" stroke-width=".3" fill="none" stroke-dasharray="1.2 1.2" opacity=".8"/>'+parts.join('')+'</svg>';
}
