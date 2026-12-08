import {pearlSvg} from './pearl-renderer.mjs?v=8.0.0';
import {MATERIALS} from './jewelry-model.mjs?v=8.0.0';
const jewelNum=x=>Number(x.toFixed(3));
const jewelCoords=p=>jewelNum(p.x)+' '+jewelNum(p.y);
export function jewelrySvg(result,metal,selected=null){
 if(!result.ok)throw Error('Cannot render infeasible design');
 const {path,placed,attachment,closure,baseStyle,mounts}=result, m=MATERIALS[metal];
 if(!m)throw new Error('Invalid metal');
 const all=attachment?[...placed,attachment]:placed;
 const xs=[...path.points.map(p=>p.x),...all.flatMap(p=>[p.x-p.radius,p.x+p.radius])],ys=[...path.points.map(p=>p.y),...all.flatMap(p=>[p.y-p.radius,p.y+p.radius])];
 const minX=Math.min(...xs)-8,maxX=Math.max(...xs)+8,minY=Math.min(...ys)-9,maxY=Math.max(...ys)+9;
 const bounds=[minX,minY,maxX-minX,maxY-minY].map(jewelNum).join(' ');
 const chain='M'+path.points.filter((_,i)=>i%4===0).map(jewelCoords).join(' L');
 const stroke=(d,width,color,extra='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
 const gradient='url(#metal-p02)';
 let base='';
 if(path.type==='ring'){
  base=stroke(chain,baseStyle==='classic'?3.7:2.0,gradient)+stroke(chain,.45,m[2]);
  const a=mounts[0];base+='<circle cx="'+a.x+'" cy="'+jewelNum(a.y)+'" r="2.5" fill="'+gradient+'" stroke="'+m[3]+'" stroke-width=".5"/>';
  if(placed.length){const p=placed[0];base+=stroke('M'+jewelCoords(a)+' L'+jewelCoords(p),2.5,gradient);}
 }else if(path.type==='earrings'){
  for(let i=0;i<mounts.length;i++){
   const a=mounts[i],p=placed[i],x=jewelNum(a.x);
   if(baseStyle==='drop'){
    base+=stroke('M'+x+' 9 Q'+jewelNum(a.x-5)+' 2 '+jewelNum(a.x-3)+' -3 Q'+x+' -8 '+jewelNum(a.x+4)+' -3 Q'+jewelNum(a.x+7)+' 1 '+jewelNum(a.x+3)+' 5',1.4,gradient);
    base+='<circle cx="'+x+'" cy="9" r="1.8" fill="none" stroke="'+m[1]+'" stroke-width="1"/>';
    if(p)base+=stroke('M'+x+' 10 L'+x+' '+jewelNum(p.y-p.radius*.75),1.2,gradient);
   }else base+='<circle cx="'+x+'" cy="0" r="'+jewelNum(p?Math.max(2.8,p.radius*.86):3.1)+'" fill="'+gradient+'" stroke="'+m[3]+'" stroke-width=".6"/>';
  }
 }else if(baseStyle==='silk'){
  base=stroke(chain,1.4,'#bca4a3')+stroke(chain,.45,'#f4e4db');
 }else if(baseStyle==='ribbon'){
  base=stroke(chain,3.6,'#c294a9')+stroke(chain,1.8,'#f4dbe4');
 }else if(baseStyle==='rope'){
  base=stroke(chain,2.2,gradient)+stroke(chain,.8,m[2],'stroke-dasharray="1.5 1.7"');
 }else if(baseStyle==='cable'){
  base=stroke(chain,1.8,m[3])+stroke(chain,1.2,gradient,'stroke-dasharray="2.5 1.8"');
 }else{
  base=stroke(chain,1.4,gradient)+stroke(chain,.3,m[2],'stroke-dasharray="1.2 1.2" opacity=".8"');
 }
 if(!path.closed&&['silk','ribbon'].includes(baseStyle))for(const p of [path.points[0],path.points.at(-1)])base+='<circle cx="'+jewelNum(p.x)+'" cy="'+jewelNum(p.y)+'" r="2" fill="'+gradient+'" stroke="'+m[3]+'" stroke-width=".4"/>';
 const parts=[];
 if(attachment){const p=attachment;parts.push('<path d="M'+jewelCoords(p.anchor)+' L'+jewelNum(p.x)+' '+jewelNum(p.y-p.spec.sizeMm*.47)+'" stroke="'+m[1]+'" stroke-width="1.25" stroke-linecap="round"/>','<circle cx="'+jewelNum(p.anchor.x)+'" cy="'+jewelNum(p.anchor.y+1.1)+'" r="1.6" fill="none" stroke="'+m[3]+'" stroke-width=".7"/>');}
 if(closure)parts.push('<rect x="'+jewelNum(closure.x-3)+'" y="'+jewelNum(closure.y-1.7)+'" width="6" height="3.4" rx="1.7" fill="url(#metal-p02)" stroke="'+m[3]+'" stroke-width=".35"/>');
 for(let i=0;i<all.length;i++){
   const p=all[i],size=p.spec.sizeMm,svg=pearlSvg(p.spec,'jewel-'+i).replace('<svg ','<svg x="'+jewelNum(-size/2)+'" y="'+jewelNum(-size/2)+'" width="'+jewelNum(size)+'" height="'+jewelNum(size)+'" ');
   const rotation=p.rotation??0,active=p.id===selected;
   parts.push('<g transform="translate('+jewelCoords(p)+')" data-component="'+i+'" role="img" aria-label="Pearl '+(i+1)+'">'+(active?'<circle r="'+jewelNum(p.radius+1.15)+'" fill="none" stroke="#408b82" stroke-width=".5" stroke-dasharray="1.5 1.1"/>':'')+'<ellipse cy="'+jewelNum(size*.14)+'" rx="'+jewelNum(size*.45)+'" ry="'+jewelNum(size*.40)+'" fill="#554c46" opacity=".12"/><g transform="rotate('+jewelNum(rotation)+')">'+svg+'</g><circle r="'+jewelNum(Math.max(p.radius,2.5))+'" fill="transparent"/></g>');
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+bounds+'" role="img" aria-label="'+path.type+' preview"><defs><linearGradient id="metal-p02" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+m[3]+'"/><stop offset=".36" stop-color="'+m[2]+'"/><stop offset=".64" stop-color="'+m[1]+'"/><stop offset="1" stop-color="'+m[3]+'"/></linearGradient></defs>'+base+parts.join('')+'</svg>';
}

