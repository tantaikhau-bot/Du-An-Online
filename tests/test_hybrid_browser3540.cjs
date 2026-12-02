// Real WebGL smoke with the generated Pages artifact and identical Render preset.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const root=path.resolve('_pages'),pages='https://tantaikhau-bot.github.io/Du-An-Online/',backend='https://wish-world.onrender.com',local='http://127.0.0.1:18766';
const mime=p=>p.endsWith('.js')?'application/javascript':p.endsWith('.html')?'text/html':p.endsWith('.css')?'text/css':p.endsWith('.svg')?'image/svg+xml':p.endsWith('.json')?'application/json':p.endsWith('.jpg')?'image/jpeg':'application/octet-stream';
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ww-hybrid-'));
 const server=spawn('python',['server.py'],{env:{...process.env,WISH_DB:path.join(tmp,'qa.sqlite3'),HOST:'127.0.0.1',PORT:'18766'},stdio:'ignore'});
 let browser;
 try{
  let ready=false;for(let i=0;i<80;i++){try{if((await fetch(local+'/healthz')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,250))}
  assert(ready,'Local Render backend did not start');
  browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  for(const [label,url] of [['Pages',pages],['Render',local+'/play']]){
   const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1});
   try{
    const page=await context.newPage(),errors=[],modelRequests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',q=>{if(q.url().includes('.vrm'))modelRequests.push(q.url())});
    await page.route('https://cdn.jsdelivr.net/npm/three@0.164.1/**',async route=>{
      const rel=new URL(route.request().url()).pathname.split('/three@0.164.1/')[1],file=path.resolve('node_modules/three',rel);
      if(!file.startsWith(path.resolve('node_modules/three')+path.sep)||!fs.existsSync(file))return route.abort();
      return route.fulfill({path:file,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}});
    });
    await page.route('https://cdn.jsdelivr.net/npm/@pixiv/three-vrm@2.1.2/lib/three-vrm.module.js',route=>route.fulfill({path:path.resolve('node_modules/@pixiv/three-vrm/lib/three-vrm.module.js'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
    await page.route(pages+'**',async route=>{
      const u=new URL(route.request().url()),rel=decodeURIComponent(u.pathname.slice('/Du-An-Online/'.length))||'index.html',file=path.resolve(root,rel);
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:'Missing asset'});
      return route.fulfill({path:file,contentType:mime(file)});
    });
    await page.route(backend+'/**',async route=>{
      const u=new URL(route.request().url());
      if(u.pathname.startsWith('/api/')){const response=await route.fetch({url:local+u.pathname+u.search,headers:{...route.request().headers(),Origin:'https://tantaikhau-bot.github.io'}});return route.fulfill({response});}
      // Optional missing remote assets use local Render proxy. Core VRM must use Pages.
      const response=await route.fetch({url:local+u.pathname+u.search,timeout:30000});return route.fulfill({response});
    });
    await page.goto(url+'?gfx=balanced',{waitUntil:'domcontentloaded',timeout:90000});
    // The built Pages and Render title must match the current source release, not an obsolete revision.
    const expectedTitle=fs.readFileSync('index.html','utf8').match(/<title>([^<]+)<\/title>/i)?.[1].replace(/&amp;/g,'&');
    assert.ok(expectedTitle?.startsWith('WISH WORLD V38.1'));
    assert.equal(await page.title(),expectedTitle);
    try{
      await page.waitForFunction(()=>window.wwGraphics59?.stage==='running'||window.wwGraphics59?.engine==='failed',{},{timeout:120000});
      const boot=await page.evaluate(()=>{const g=window.wwGraphics59||{};return {engine:g.engine,stage:g.stage,error:g.error,patch:g.patch}});
      assert.equal(boot.engine,'three',JSON.stringify(boot));assert.equal(boot.patch,'open-world-pvp-alpha');
      // This smoke tests assets, not onboarding. The independent Stability regression
      // already exercises real clicks, movement and combat. The software GPU can
      // stall actionability checks even after the engine and VRM are ready.
      await page.waitForFunction(()=>window.wwGraphics59?.avatarAsset?.startsWith('VRM '),{},{timeout:180000});
    }catch(e){
      console.log(label+' BOOT DIAGNOSTIC '+JSON.stringify(await page.evaluate(()=>{const g=window.wwGraphics59||{};return {engine:g.engine,stage:g.stage,error:g.error,avatar:g.avatarAsset,nature:g.nature203?.status}})),errors,modelRequests);
      throw e;
    }
    const info=await page.evaluate(()=>{const g=window.wwGraphics59;return {engine:g.engine,avatar:g.avatarAsset,preset:g.preset,drawCalls:g.drawCalls,fps:g.fps,batches:g.staticBatch305,nature:g.nature203?.status,worldBatch:g.worldBatch355}});
    assert.equal(info.engine,'three');assert.ok(info.avatar.startsWith('VRM '));assert.equal(info.preset,'balanced');assert.ok(info.worldBatch?.buildings?.saved+info.worldBatch?.river?.saved>0,JSON.stringify(info.worldBatch));assert.equal(info.worldBatch.buildings.errors+info.worldBatch.river.errors,0);assert.ok(info.batches?.saved>=11,JSON.stringify(info));
    if(label==='Pages'){assert.ok(modelRequests.some(u=>u.startsWith(pages+'assets/')),JSON.stringify(modelRequests));assert.ok(!modelRequests.some(u=>u.startsWith(backend)),JSON.stringify(modelRequests));assert.equal(await page.locator('body > aside').filter({hasText:'GitHub Pages · Phiên đăng nhập'}).count(),0)}
    assert.deepEqual(errors,[]);
    console.log(label+' SOFTWARE GPU DIAGNOSTIC '+JSON.stringify(info));
    // Screenshot is diagnostic only; do not block a verified asset release on GPU readback.
    fs.mkdirSync('test-output',{recursive:true});try{await page.screenshot({path:'test-output/hybrid-'+label.toLowerCase()+'.png',timeout:15000})}catch(e){console.warn('Diagnostic screenshot unavailable',String(e.message).slice(0,200))}
   }finally{await context.close()}
  }
 }finally{await browser?.close();server.kill();await new Promise(r=>server.once('exit',r));fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
