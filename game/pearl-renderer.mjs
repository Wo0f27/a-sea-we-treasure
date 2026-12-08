import {COLORS, OVERTONES, SHAPES, SURFACES, SIZE_RANGE} from './pearl-catalog.mjs?v=8.0.0';

const own=(obj,key)=>Object.hasOwn(obj,key);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const fmt=n=>Number(n.toFixed(3));
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function mix(hex,other,t){const a=rgb(hex),b=rgb(other);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');}
function rng(seed){let x=seed>>>0;return ()=>{x=(x+0x6D2B79F5)>>>0;let z=x;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296;};}
export function validateSpec(s){
  if(!s||typeof s!=='object') throw new TypeError('Specimen required');
  for(const [k,options] of [['bodyColor',COLORS],['overtone',OVERTONES],['shape',SHAPES],['surface',SURFACES]])
    if(!own(options,s[k])) throw new RangeError('Invalid '+k);
  if(!Number.isFinite(s.sizeMm)||s.sizeMm<SIZE_RANGE[0]||s.sizeMm>SIZE_RANGE[1]) throw new RangeError('Invalid size');
  if(!Number.isFinite(s.luster)||s.luster<0||s.luster>1) throw new RangeError('Invalid luster');
  if(!Number.isInteger(s.visualSeed)||s.visualSeed<0||s.visualSeed>0xffffffff) throw new RangeError('Invalid seed');
  return {...s};
}
const outline={
  round:'M50 4 A46 46 0 1 1 49.999 4Z',
  semi_round:'M50 5 C77 3 95 23 96 49 C98 78 77 94 51 95 C25 96 5 78 4 50 C4 23 23 6 50 5Z',
  oval:'M50 3 C73 3 84 25 84 50 C84 76 73 97 50 97 C27 97 16 76 16 50 C16 24 27 3 50 3Z',
  button:'M50 18 C75 18 97 31 97 50 C97 69 75 82 50 82 C25 82 3 69 3 50 C3 31 25 18 50 18Z',
  drop:'M50 3 C57 21 91 44 91 65 C91 86 73 98 50 98 C27 98 9 86 9 65 C9 44 43 21 50 3Z',
  pear:'M50 5 C65 6 71 24 80 39 C91 56 90 79 75 90 C59 102 35 98 19 84 C7 70 15 48 25 35 C35 20 35 7 50 5Z',
  circled:'M50 4 C77 4 87 22 88 48 C90 75 75 96 49 97 C24 97 11 76 12 49 C13 24 26 4 50 4Z'
};
export function geometry(spec){
  const s=validateSpec(spec);
  const ratio={round:1,semi_round:1,oval:.74,button:1.47,drop:.86,pear:.82,baroque:.91,circled:.81}[s.shape];
  return {widthMm:fmt(s.sizeMm*Math.min(1,ratio)),heightMm:fmt(s.sizeMm*Math.min(1,1/ratio))};
}
function baroque(seed){
  const r=rng(seed^0xBA70),points=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,rad=36+r()*12;return [50+Math.cos(a)*rad,50+Math.sin(a)*rad]});
  const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2].map(fmt).join(' ');
  return 'M'+midpoint(points.at(-1),points[0])+' '+points.map((p,i)=>'Q'+p.map(fmt).join(' ')+' '+midpoint(p,points[(i+1)%points.length])).join(' ')+'Z';
}
export function pearlSvg(input,instance='pearl'){
  const s=validateSpec(input);
  if(typeof instance!=='string'||!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(instance))throw new RangeError('Invalid instance ID');
  const id=k=>instance+'-'+k, url=k=>'url(#'+id(k)+')';
  const body=COLORS[s.bodyColor][1], tone=OVERTONES[s.overtone][1];
  const lit=mix(body,'#ffffff',.55),mid=mix(body,'#ffffff',.11),shade=mix(body,'#343448',.56),edge=mix(body,'#ffffff',.17);
  const r=rng(s.visualSeed), path=s.shape==='baroque'?baroque(s.visualSeed):outline[s.shape];
  const glintX=30+r()*8,glintY=24+r()*7, highlight=fmt(.2+.68*s.luster);
  const texture=[];
  if(s.surface==='fine'||s.surface==='organic'){
    const count=s.surface==='organic'?24:16;
    for(let i=0;i<count;i++){
      const x=10+r()*80,y=10+r()*80,rad=(s.surface==='organic'?1.4:.4)+r()*(s.surface==='organic'?2.4:.7);
      texture.push('<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rad)+'" ry="'+fmt(rad*.57)+'" fill="'+(i%2?'#fff':shade)+'" opacity="'+fmt(.035+r()*.09)+'"/>');
    }
  }
  if(s.surface==='rippled'||s.surface==='circled'||s.shape==='circled'){
    const count=s.surface==='rippled'?4:3;
    for(let i=0;i<count;i++){
      const y=30+i*14+r()*3;
      texture.push('<path d="M2 '+fmt(y)+' Q50 '+fmt(y+9+r()*4)+' 98 '+fmt(y-1)+'" fill="none" stroke="'+shade+'" stroke-width="'+(s.surface==='rippled'?.75:1.3)+'" opacity=".18"/><path d="M2 '+fmt(y+1.6)+' Q50 '+fmt(y+11)+' 98 '+fmt(y+.6)+'" stroke="#fff" fill="none" stroke-width=".65" opacity=".20"/>');
    }
  }
  const over=tone?'<path d="'+path+'" fill="'+url('tone')+'" opacity=".48"/>':'';
  const rainbow=s.overtone==='rainbow'?'<path d="'+path+'" fill="'+url('rainbow')+'" opacity=".35"/>':'';
  const title=COLORS[s.bodyColor][0]+' '+SHAPES[s.shape]+' pearl';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="'+title+'"><defs>'+
    '<radialGradient id="'+id('base')+'" cx=".32" cy=".27" r=".76"><stop stop-color="'+lit+'"/><stop offset=".32" stop-color="'+mid+'"/><stop offset=".65" stop-color="'+body+'"/><stop offset=".91" stop-color="'+shade+'"/><stop offset="1" stop-color="'+edge+'"/></radialGradient>'+
    '<radialGradient id="'+id('tone')+'" cx=".78" cy=".72" r=".65"><stop stop-color="'+(tone||body)+'"/><stop offset=".7" stop-color="'+(tone||body)+'" stop-opacity=".3"/><stop offset="1" stop-color="'+(tone||body)+'" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="'+id('rainbow')+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ec5dc" stop-opacity="0"/><stop offset=".35" stop-color="#b4dccc"/><stop offset=".62" stop-color="#dcacd5"/><stop offset="1" stop-color="#ebcc8b" stop-opacity=".1"/></linearGradient>'+
    '<radialGradient id="'+id('shine')+'" cx=".5" cy=".5" r=".5"><stop stop-color="#fff" stop-opacity="'+highlight+'"/><stop offset=".53" stop-color="#fff" stop-opacity="'+fmt(highlight*.55)+'"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'+
    '<clipPath id="'+id('clip')+'"><path d="'+path+'"/></clipPath></defs>'+
    '<path d="'+path+'" fill="'+url('base')+'"/>'+over+rainbow+
    '<g clip-path="'+url('clip')+'">'+texture.join('')+
    '<ellipse cx="'+fmt(glintX)+'" cy="'+fmt(glintY)+'" rx="'+fmt(27-12*s.luster)+'" ry="'+fmt(17-9*s.luster)+'" transform="rotate(-28 '+fmt(glintX)+' '+fmt(glintY)+')" fill="'+url('shine')+'"/>'+
    '<ellipse cx="'+fmt(glintX-1)+'" cy="'+fmt(glintY-1)+'" rx="'+fmt(5+4*s.luster)+'" ry="'+fmt(2+2*s.luster)+'" fill="#fff" opacity="'+fmt(.04+.68*s.luster*s.luster)+'" transform="rotate(-26 '+fmt(glintX)+' '+fmt(glintY)+')"/>'+
    '<path d="M19 70 Q44 94 75 73" stroke="#fff" fill="none" stroke-width="1.1" opacity="'+fmt(.08+.15*s.luster)+'" stroke-linecap="round"/></g></svg>';
}

