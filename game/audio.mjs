// Original synthesized soundscape; independent of gameplay and save records.
export const AUDIO_KEY='a-sea-we-treasure-audio-v1';
export function loadAudio(storage){
 try{return JSON.parse(storage?.getItem(AUDIO_KEY)||'false')===true;}catch{return false;}
}
export function saveAudio(storage,on){try{storage.setItem(AUDIO_KEY,JSON.stringify(on===true));return true;}catch{return false;}}
export function createSeaAudio(Context){
 let ctx=null,master=null,bed=null,noiseBuffer=null,enabled=false,visible=true,region=null,last=-Infinity;
 const stopBed=()=>{if(!bed)return;try{bed.stop();bed.disconnect();}catch{}bed=null;};
 function sync(){
  if(!ctx)return;
  const active=enabled&&visible&&ctx.state==='running';
  master.gain.setTargetAtTime(active?.32:0,ctx.currentTime,.045);
  if(!active||!region){stopBed();return;}
  if(bed)return;
  if(!noiseBuffer){
  const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buffer.getChannelData(0);
  let x=0;
  for(let i=0;i<data.length;i++){x=.97*x+.03*(Math.random()*2-1);data[i]=x*(.72+.28*Math.sin(2*Math.PI*i/data.length));}
  // Fade loop edges to prevent a click.
  for(let i=0;i<256;i++){data[i]*=i/256;data[data.length-1-i]*=i/256;}
  noiseBuffer=buffer;
  }
  bed=ctx.createBufferSource();bed.buffer=noiseBuffer;bed.loop=true;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=region==='moonlit-grotto'?260:region==='coral-garden'?520:380;
  const gain=ctx.createGain();gain.gain.value=.42;bed.connect(filter);filter.connect(gain);gain.connect(master);bed.start();
  bed.onended=()=>{filter.disconnect();gain.disconnect();};
 }
 function safe(fn){try{return fn();}catch{return false;}}
 return {
  enable(on){enabled=on===true;return safe(()=>{sync();return enabled;});},
  unlock(){return safe(()=>{if(!enabled||!visible||!Context)return false;if(!ctx){ctx=new Context();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);}
   if(ctx.state==='running'){sync();return true;} const pending=ctx.resume();Promise.resolve(pending).then(()=>safe(sync)).catch(()=>{});sync();return true;});},
  scene(next){return safe(()=>{if(region!==next){stopBed();region=next;}sync();});},
  visibility(on){visible=on;return safe(sync);},
  effect(kind){return safe(()=>{
   if(!enabled||!visible||!ctx||ctx.state!=='running'||ctx.currentTime-last<.085)return false;
   const notes={bubble:[640,360],ambient:[420,520],uncover:[260,390],collect:[440,660],crack:[190,140],reveal:[480,720,960],reward:[523,659,784],bell:[392,587],dive:[220,330]}[kind];
   if(!notes)return false;last=ctx.currentTime;
   notes.forEach((hz,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.085;osc.type='sine';osc.frequency.setValueAtTime(hz,t);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.11,t+.025);gain.gain.exponentialRampToValueAtTime(.001,t+.20);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+.22);osc.onended=()=>{osc.disconnect();gain.disconnect();};});return true;
  });}
 };
}
