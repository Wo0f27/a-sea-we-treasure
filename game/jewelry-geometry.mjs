import {validateSpec} from './pearl-renderer.mjs?v=5.0.0';

// All model-space measurements are in mm. Radius includes the conservative
// control-point hull of the source SVG silhouette at any rotation.
const bounds={round:.46,semi_round:.56,oval:.53,button:.51,drop:.56,pear:.60,baroque:.48,circled:.56};
export const radius=spec=>{validateSpec(spec);return bounds[spec.shape]*spec.sizeMm;};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function makePath(type,length){
  if(!['bracelet','necklace'].includes(type)||!Number.isFinite(length)||length<80||length>600)throw new RangeError('Invalid base');
  const closed=type==='bracelet', n=1024, raw=[];
  for(let i=0;i<=n;i++){
    const t=i/n, a=closed?-Math.PI/2+2*Math.PI*t:Math.PI*1.17-Math.PI*1.34*t;
    raw.push({x:Math.cos(a),y:Math.sin(a)*(closed?1:1.15)});
  }
  let total=0; const cumulative=[0];for(let i=1;i<raw.length;i++){total+=distance(raw[i-1],raw[i]);cumulative.push(total)}
  const scale=length/total, points=raw.map(p=>({x:p.x*scale,y:p.y*scale}));const d=cumulative.map(x=>x*scale);
  function at(s){
    s=Math.max(0,Math.min(length,s));let lo=0,hi=n;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(d[mid]<s)lo=mid;else hi=mid;}
    const q=(s-d[lo])/(d[hi]-d[lo]),a=points[lo],b=points[hi];
    return {x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q,angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI};
  }
  return {type,length,closed,points,at};
}
export function collisions(placed,gap){
 const conflicts=[];for(let i=0;i<placed.length;i++)for(let j=i+1;j<placed.length;j++){
   const a=placed[i],b=placed[j];if(distance(a,b)+.00001<a.radius+b.radius+gap)conflicts.push([a.id,b.id]);
 }return conflicts;
}
export function layoutJewelry({type,length,gap=1,arrangement='spread',beads,pendant=null}){
 if(!Array.isArray(beads)||beads.length>80||!['spread','cluster'].includes(arrangement)||!Number.isFinite(gap)||gap<0||gap>8)throw new RangeError('Invalid arrangement');
 const path=makePath(type,length), ids=new Set();
 const rs=beads.map(b=>{if(typeof b.id!=='string'||ids.has(b.id))throw new Error('Duplicate or missing component');ids.add(b.id);if(!Number.isFinite(b.rotation??0))throw new RangeError('Invalid rotation');return radius(b.spec);});
 if(pendant){if(ids.has(pendant.id)||typeof pendant.id!=='string')throw new Error('Duplicate pendant');radius(pendant.spec);}
 const margin=path.closed?5:4, n=beads.length, maxR=Math.max(0,...rs);
 const fail=()=>({ok:false,reason:'This base is too short for the selected pearls and spacing. Increase length, reduce the gap, or remove a pearl.',path,placed:[]});
 let placed=[];
 if(n){
  const first=margin+rs[0],last=length-margin-rs[n-1];
  if(last<first)return fail();
  // Arc-length candidates, validated against all Euclidean pairs including
  // the closed-loop seam. Increase separation only if curvature requires it.
  let fit=false;
  for(let f=1;f<=1.401;f+=.02){
   const steps=rs.slice(1).map((r,i)=>(rs[i]+r+gap)*f);
   const needed=steps.reduce((a,b)=>a+b,0),slack=last-first-needed;
   if(slack<-.00001)break;
   let s=n===1?length/2:first+(arrangement==='cluster'?slack/2:0);
   const extra=arrangement==='spread'&&n>1?slack/(n-1):0;
   placed=beads.map((b,i)=>{if(i)s+=steps[i-1]+extra;return {...b,...path.at(s),s,radius:rs[i]};});
   if(!collisions(placed,gap).length){fit=true;break;}
  }
  if(!fit)return fail();
 }
 let attachment=null;
 if(pendant){
  const p=path.at(length/2),r=radius(pendant.spec);
  // Set the pendant below the bottommost neighboring pearl or base; extra gap
  // accounts for the jump ring. Check all specimens, not just nearest neighbor.
  const y=Math.max(p.y+2,...placed.map(b=>b.y+b.radius))+r+Math.max(3,gap);
  attachment={...pendant,anchor:p,x:p.x,y,radius:r,angle:0};
  if(collisions([...placed,attachment],gap).length)return fail();
 }
 return {ok:true,path,placed,attachment,closure:path.closed?path.at(0):null,maxRadius:maxR};
}
