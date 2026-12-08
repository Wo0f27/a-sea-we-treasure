import test from 'node:test';
import assert from 'node:assert/strict';
import {createSeaAudio,loadAudio,saveAudio,AUDIO_KEY} from './audio.mjs';
function fakeAudio(){
 const stats={contexts:0,buffers:0,beds:0,stops:0,notes:0,level:0};
 const param=()=>({value:0,setTargetAtTime(v){stats.level=v;},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param()});
 class Context {
  constructor(){stats.contexts++;this.state='suspended';this.sampleRate=8000;this.currentTime=1;}
  resume(){this.state='running';return Promise.resolve();}
  createGain(){return node();}
  createBuffer(_c,n){stats.buffers++;return {getChannelData:()=>new Float32Array(n)};}
  createBufferSource(){return {...node(),start(){stats.beds++;},stop(){stats.stops++;this.onended?.();}};}
  createBiquadFilter(){return node();}
  createOscillator(){return {...node(),start(){stats.notes++;},stop(){this.onended?.();}};}
 }
 return {Context,stats};
}
test('audio opt-in is separate, defaults to off and survives local reload',()=>{
 const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 assert.equal(loadAudio(s),false);assert.equal(saveAudio(s,true),true);assert.equal(loadAudio(s),true);assert.equal(m.size,1);assert.equal(m.get(AUDIO_KEY),'true');
 assert.equal(loadAudio({getItem(){throw Error();}}),false);assert.equal(saveAudio(null,true),false);
});
test('no context before opt-in; one ambient bed, regional transition, hiding and mute',()=>{
 const {Context,stats}=fakeAudio(),a=createSeaAudio(Context);
 a.scene('shallow-lagoon');assert.equal(a.unlock(),false);assert.equal(stats.contexts,0);
 a.enable(true);assert.equal(stats.contexts,0);assert.equal(a.unlock(),true);assert.equal(stats.beds,1);
 a.unlock();assert.equal(stats.beds,1);assert.equal(a.effect('collect'),true);assert.equal(stats.notes,2);assert.equal(a.effect('bubble'),false);
 a.scene('coral-garden');assert.equal(stats.stops,1);assert.equal(stats.beds,2);
 a.visibility(false);assert.equal(stats.stops,2);assert.equal(stats.level,0);assert.equal(a.effect('reward'),false);
 a.visibility(true);assert.equal(stats.beds,3);assert.equal(stats.buffers,1);a.scene(null);assert.equal(stats.stops,3);
 a.enable(false);assert.equal(stats.level,0);assert.equal(a.effect('bell'),false);
});
test('missing and failing audio contexts are nonfatal',()=>{
 const a=createSeaAudio(undefined);a.enable(true);assert.equal(a.unlock(),false);assert.equal(a.effect('collect'),false);
 const b=createSeaAudio(class{constructor(){throw Error('not supported');}});b.enable(true);assert.equal(b.unlock(),false);
});
