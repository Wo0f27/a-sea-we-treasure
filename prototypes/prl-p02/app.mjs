import {pearlSvg} from '../prl-p01/renderer.mjs';
import {SAMPLES,DEFAULT_DESIGN} from './catalog.mjs';
import {layoutJewelry} from './geometry.mjs';
import {jewelrySvg} from './render.mjs';
const $=id=>document.getElementById(id);
let serial=0, selection=null, editMode='add', past=[], future=[];
const tabs=[...document.querySelectorAll('[data-tab]')];
let activeTab='pearls';
function activateTab(name,focus=false){
 activeTab=name;
 tabs.forEach(t=>{const active=t.dataset.tab===name;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;$('panel-'+t.dataset.tab).hidden=!active;if(active&&focus)t.focus();});
}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>activateTab(t.dataset.tab));t.addEventListener('keydown',e=>{const keys={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};if(Object.hasOwn(keys,e.key)){e.preventDefault();activateTab(tabs[keys[e.key]].dataset.tab,true);}})});
activateTab(activeTab);
const clone=x=>structuredClone(x), sample=(i,id)=>({id:id??'pearl-'+(++serial),name:SAMPLES[i].name,spec:clone(SAMPLES[i].spec),rotation:0});
function initial(){return {...DEFAULT_DESIGN,beads:[0,2,0,1,0,3,4,3,0,1,0,2].map(i=>sample(i))};}
let design=initial();
function calculate(d){return layoutJewelry({...d,pendant:d.pendant?{...sample(1,'pendant'),id:'pendant'}:null});}
function change(next){
 const result=calculate(next);
 if(!result.ok){render(result.reason);return false;}
 past.push(clone(design));if(past.length>80)past.shift();future=[];design=next;render();return true;
}
function select(id,fromPreview=false){selection=id;if(fromPreview)activateTab('pearls');render();}
function render(error=''){
 const result=calculate(design);const ids=design.beads.map(b=>b.id);if(selection==='pendant'&&!design.pendant||selection!=='pendant'&&!ids.includes(selection))selection=null;
 $('stage').innerHTML=jewelrySvg(result,design.metal,selection);
 const displayed=result.attachment?[...result.placed,result.attachment]:result.placed;
 $('stage').querySelectorAll('[data-component]').forEach((g,i)=>g.addEventListener('click',()=>select(displayed[i].id,true)));
 $('design-name').textContent='Your '+design.type;$('count').textContent=design.beads.length+' pearls'+(design.pendant?' + pendant':'');
 $('status').classList.toggle('invalid',!!error);$('status').textContent=error||'Fits · '+design.length+' mm path · '+design.gap+' mm gap';
 $('length').value=design.length;$('length-value').textContent=design.length+' mm';$('gap').value=design.gap;$('gap-value').textContent=design.gap+' mm';
 $('pendant').textContent=design.pendant?'Remove pearl pendant':'Add pearl pendant';$('pendant').setAttribute('aria-pressed',String(design.pendant));
 for(const [selector,field] of [['[data-type]','type'],['[data-metal]','metal'],['[data-arrangement]','arrangement']])document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[field]===design[field])));
 const index=design.beads.findIndex(b=>b.id===selection),b=design.beads[index];$('selected-label').textContent=b?b.name+' · '+b.spec.sizeMm+' mm · '+b.rotation+'°':selection==='pendant'?'Pendant selected':'Choose a pearl in the strip or preview.';
 $('left').disabled=index<=0;$('right').disabled=index<0||index>=design.beads.length-1;$('rotate').disabled=index<0;$('remove').disabled=index<0&&selection!=='pendant';$('undo').disabled=!past.length;$('redo').disabled=!future.length;
 const previousScroll=$('sequence').scrollLeft;
 $('sequence').replaceChildren();
 design.beads.forEach((b,i)=>{const el=document.createElement('button');el.type='button';el.setAttribute('aria-pressed',String(b.id===selection));el.setAttribute('aria-label','Select pearl '+(i+1)+', '+b.name);el.innerHTML=pearlSvg(b.spec,'strip-'+i)+'<span>'+ (i+1) +' · '+b.spec.sizeMm+'mm</span>';el.onclick=()=>select(b.id);$('sequence').append(el);});
 $('sequence').scrollLeft=previousScroll;
 $('add-mode').setAttribute('aria-pressed',String(editMode==='add'));$('replace-mode').setAttribute('aria-pressed',String(editMode==='replace'));
}
for(const [id,field] of [['types','type'],['metals','metal'],['arrangements','arrangement']])$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{const val=b.dataset[field];const next={...design,[field]:val};if(field==='type'&&val!==design.type)next.length=val==='bracelet'?180:300;change(next);});
$('length').addEventListener('change',e=>change({...design,length:Number(e.target.value)}));
$('gap').addEventListener('change',e=>change({...design,gap:Number(e.target.value)}));
for(const id of ['length','gap'])$(id).addEventListener('input',e=>{$(id+'-value').textContent=e.target.value+' mm';});
$('pendant').onclick=()=>change({...design,pendant:!design.pendant});
$('add-mode').onclick=()=>{editMode='add';render()};$('replace-mode').onclick=()=>{editMode='replace';render()};
SAMPLES.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',s.name+', '+s.spec.sizeMm+' millimeters');b.innerHTML=pearlSvg(s.spec,'tray-'+i)+'<span>'+s.name+'</span><small>'+s.spec.sizeMm+' mm</small>';b.onclick=()=>{const beads=clone(design.beads),index=beads.findIndex(p=>p.id===selection);if(editMode==='replace'){if(index<0){render('Select a strand pearl before replacing it.');return;}beads[index]=sample(i,beads[index].id);}else beads.splice(index>=0?index+1:beads.length,0,sample(i));const target=editMode==='replace'?beads[index].id:beads[index>=0?index+1:beads.length-1].id;if(change({...design,beads})){selection=target;render();}};$('tray').append(b);});
function shift(offset){const beads=clone(design.beads),i=beads.findIndex(b=>b.id===selection),j=i+offset;if(i<0||j<0||j>=beads.length)return;[beads[i],beads[j]]=[beads[j],beads[i]];change({...design,beads});}
$('left').onclick=()=>shift(-1);$('right').onclick=()=>shift(1);
$('rotate').onclick=()=>change({...design,beads:design.beads.map(b=>b.id===selection?{...b,rotation:(b.rotation+45)%360}:b)});
$('remove').onclick=()=>{if(selection==='pendant')change({...design,pendant:false});else change({...design,beads:design.beads.filter(b=>b.id!==selection)});};
$('undo').onclick=()=>{if(!past.length)return;future.push(clone(design));design=past.pop();render();};
$('redo').onclick=()=>{if(!future.length)return;past.push(clone(design));design=future.pop();render();};
$('reset').onclick=()=>{selection=null;editMode='add';change(initial());};
render();
