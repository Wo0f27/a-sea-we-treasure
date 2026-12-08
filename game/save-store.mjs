import {validateSave} from './collection.mjs?v=8.0.0';
export const DB_NAME='a-sea-we-treasure-production';
export function openDatabase(factory){
 return new Promise((resolve,reject)=>{
  if(!factory){reject(Error('IndexedDB unavailable.'));return;}
  let settled=false;
  const req=factory.open(DB_NAME,1);
  const fail=()=>{if(!settled){settled=true;reject(req.error||Error('Storage unavailable.'));}};
  req.onupgradeneeded=()=>req.result.createObjectStore('saves');
  req.onblocked=()=>{if(!settled){settled=true;reject(Error('Close other copies and reload.'));}};
  req.onerror=fail;
  req.onsuccess=()=>{const db=req.result;if(settled){db.close();return;}settled=true;db.onversionchange=()=>db.close();resolve(db);};
 });
}
export function readRecord(db,key='current'){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('saves','readonly'),req=tx.objectStore('saves').get(key);
  tx.oncomplete=()=>{try{resolve(req.result===undefined?null:validateSave(req.result));}catch(e){reject(e);}};
  tx.onabort=tx.onerror=()=>reject(tx.error||Error('Read failed.'));
 });
}
// A single transaction prevents partial reward claims and stale-tab overwrites.
// Recovery snapshot is written atomically with a validated restore.
export function commitRecord(db,expected,proposed,{archive=false}={}){
 return new Promise((resolve,reject)=>{
  let output,reason;
  const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves'),req=store.get('current');
  req.onsuccess=()=>{
   try{
    const current=req.result===undefined?null:validateSave(req.result);
    if((current?.revision??null)!==expected)throw Error('Save changed in another tab. Reload before continuing. Export this visit first if needed.');
    output=validateSave({...proposed,revision:current?current.revision+1:0});
    if(archive&&current)store.put(current,'before-restore');
    store.put(output,'current');
   }catch(e){reason=e;tx.abort();}
  };
  tx.oncomplete=()=>resolve(output);
  tx.onabort=tx.onerror=()=>reject(reason||tx.error||Error('Write failed; previous save retained.'));
 });
}

