import {COLORS,OVERTONES,SHAPES,SURFACES,DEFAULT} from './catalog.mjs';
import {pearlSvg,geometry} from './renderer.mjs';
const $=id=>document.getElementById(id);
let spec={...DEFAULT};
const groups=[['colors',COLORS,'bodyColor'],['shapes',SHAPES,'shape'],['overtones',OVERTONES,'overtone'],['surfaces',SURFACES,'surface']];
function button(label,key,field,color){
 const b=document.createElement('button');b.type='button';b.dataset.value=key;b.dataset.field=field;b.className=color?'swatch':'option';b.setAttribute('aria-label',label);b.title=label;
 if(color){const dot=document.createElement('span');dot.style.setProperty('--swatch',color);dot.setAttribute('aria-hidden','true');b.append(dot);}else b.textContent=label;
 b.addEventListener('click',()=>{spec={...spec,[field]:key};render();});return b;
}
for(const [id,dict,field] of groups) for(const [k,v] of Object.entries(dict))$(id).append(button(Array.isArray(v)?v[0]:v,k,field,field==='bodyColor'?v[1]:null));
function render(){
 $('hero-pearl').innerHTML=pearlSvg(spec,'hero');
 const scale=.53+(spec.sizeMm-2)/16*.45; $('hero-pearl').style.transform='scale('+scale+')';
 $('preview-title').textContent=COLORS[spec.bodyColor][0]+' '+SHAPES[spec.shape].toLowerCase()+' pearl';
 $('color-label').textContent=COLORS[spec.bodyColor][0];
 $('size-label').textContent=spec.sizeMm+' mm';
 $('description').textContent=OVERTONES[spec.overtone][0]+' overtone · '+SURFACES[spec.surface]+' · '+(spec.luster<.33?'Satin':spec.luster<.76?'Glossy':'Mirror')+' luster';
 $('seed-label').textContent='Natural variation seed: '+spec.visualSeed;
 $('size').value=spec.sizeMm; $('luster').value=Math.round(spec.luster*100);
 const g=geometry(spec);$('size-output').textContent=spec.sizeMm+' mm ('+g.widthMm+' × '+g.heightMm+')';$('luster-output').textContent=Math.round(spec.luster*100)+'%';
 document.querySelectorAll('[data-field]').forEach(b=>b.setAttribute('aria-pressed',String(spec[b.dataset.field]===b.dataset.value)));
 for(const b of $('gallery').children){const shape=b.dataset.value;b.querySelector('.art').innerHTML=pearlSvg({...spec,shape},'sample-'+shape);b.setAttribute('aria-pressed',String(spec.shape===shape));}
}
for(const [key,label] of Object.entries(SHAPES)){
 const b=document.createElement('button');b.className='sample';b.type='button';b.dataset.value=key;b.setAttribute('aria-label','Select '+label+' shape');
 const art=document.createElement('span');art.className='art';art.style.width='100%';b.append(art,document.createTextNode(label));b.addEventListener('click',()=>{spec={...spec,shape:key};render();});$('gallery').append(b);
}
$('size').addEventListener('input',e=>{spec={...spec,sizeMm:Number(e.target.value)};render();});$('luster').addEventListener('input',e=>{spec={...spec,luster:Number(e.target.value)/100};render();});
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const pick=d=>{const keys=Object.keys(d);return keys[seed()%keys.length]};
$('new-seed').addEventListener('click',()=>{spec={...spec,visualSeed:seed()};render();});
$('reset').addEventListener('click',()=>{spec={...DEFAULT};render();});
$('random').addEventListener('click',()=>{spec={bodyColor:pick(COLORS),overtone:pick(OVERTONES),shape:pick(SHAPES),surface:pick(SURFACES),sizeMm:2+(seed()%33)/2,luster:(seed()%101)/100,visualSeed:seed()};render();});
render();
