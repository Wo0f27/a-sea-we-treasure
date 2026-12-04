// Deterministic transaction double. Tests adapter event handling and atomic rollback, not native IndexedDB.
export function fakeDb(){
 const records=new Map();let fail=false,queue=Promise.resolve();
 return {close(){},failNext(){fail=true},transaction(){
  let begin;const start=new Promise(r=>begin=r),prev=queue;let finish;queue=new Promise(r=>finish=r);
  let aborted=false,working,req;const tx={error:null,abort(){aborted=true},objectStore(){return {get(key){req={};begin(key);return req},put(value,key){working.set(key,structuredClone(value));}}}};
  prev.then(()=>start).then(key=>{
   working=new Map(records);req.result=structuredClone(working.get(key));req.onsuccess?.();
   if(fail){fail=false;aborted=true;tx.error=new Error('injected write failure');}
   if(aborted)tx.onabort?.();else{records.clear();for(const [k,v] of working)records.set(k,v);tx.oncomplete?.();}
   finish();
  });return tx;
 }};
}
