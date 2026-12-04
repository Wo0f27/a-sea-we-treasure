const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const [w,h] of [[1280,900],[390,844],[320,700]]){
 const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<700,isMobile:w<700});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('http://127.0.0.1:8000/prototypes/prl-p01/');await page.locator('#hero-pearl svg').waitFor();
 assert.equal(await page.locator('#colors button').count(),16);assert.equal(await page.locator('#gallery button').count(),8);
 await page.getByRole('button',{name:'Peacock',exact:true}).click();await page.getByRole('button',{name:'Baroque',exact:true}).click();
 await page.getByRole('button',{name:'Organic',exact:true}).click();await page.getByRole('button',{name:'Rainbow',exact:true}).click();
 assert.match(await page.locator('#preview-title').innerText(),/Peacock baroque/);
 const first=await page.locator('#hero-pearl').innerHTML();await page.locator('#new-seed').click();assert.notEqual(await page.locator('#hero-pearl').innerHTML(),first);
 await page.locator('#size').fill('18');assert.match(await page.locator('#size-label').innerText(),/18 mm/);
 await page.locator('#luster').fill('0');assert.match(await page.locator('#description').innerText(),/Satin/);
 await page.getByRole('button',{name:'Select Drop shape'}).click();assert.match(await page.locator('#preview-title').innerText(),/drop/);
 await page.locator('#random').click();await page.locator('#reset').click();assert.match(await page.locator('#preview-title').innerText(),/Blush round/);
 const ids=await page.locator('svg [id]').evaluateAll(nodes=>nodes.map(n=>n.id));assert.equal(new Set(ids).size,ids.length);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 const min=await page.locator('button').evaluateAll(nodes=>Math.min(...nodes.map(n=>Math.min(n.getBoundingClientRect().width,n.getBoundingClientRect().height))));assert.ok(min>=43.9,'minimum touch target '+min);
 assert.deepEqual(errors,[]);await page.evaluate(()=>window.scrollTo(0,0));console.log(w+'px: interactions, unique IDs, no horizontal overflow, min touch target '+min.toFixed(1)+'px, no console errors');
 await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
