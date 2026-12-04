import {validateSave,nextRevision} from './inventory.mjs';
export const DB_NAME='a-sea-we-treasure-p04-lab';
export function openDatabase(factory=globalThis.indexedDB){
 return new Promise((resolve,reject)=>{
  if(!factory){reject(new Error('IndexedDB is unavailable.'));return;}
  const req=factory.open(DB_NAME,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('saves');
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();resolve(db);};
  req.onerror=()=>reject(req.error||new Error('Could not open storage.'));
  req.onblocked=()=>reject(new Error('Close other open copies of the prototype and retry.'));
 });
}
export function readRecord(db,key='current'){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('saves','readonly'),req=tx.objectStore('saves').get(key);
  tx.oncomplete=()=>{try{resolve(req.result===undefined?null:validateSave(req.result));}catch(e){reject(e);}};
  tx.onabort=tx.onerror=()=>reject(tx.error||new Error('Read failed.'));
 });
}
// A single read/write transaction covers the revision check, restore archive and current snapshot.
export function commitRecord(db,expected,proposed,{archive=false}={}){
 return new Promise((resolve,reject)=>{
  let result,reason;
  const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves'),req=store.get('current');
  req.onsuccess=()=>{
   try{
    const current=req.result===undefined?null:validateSave(req.result);
    if((current?.revision??null)!==expected)throw new Error('Save changed in another tab. Reload before trying again.');
    result=current?nextRevision(current,proposed):validateSave({...proposed,revision:0});
    if(archive&&current)store.put(current,'before-restore');
    store.put(result,'current');
   }catch(e){reason=e;tx.abort();}
  };
  tx.oncomplete=()=>resolve(result);
  tx.onabort=tx.onerror=()=>reject(reason||tx.error||new Error('Write failed; previous save retained.'));
 });
}
