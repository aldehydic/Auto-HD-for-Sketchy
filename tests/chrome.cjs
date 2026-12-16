const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const dir=path.resolve('chrome');
 const ctx=await chromium.launchPersistentContext('',{channel:'chromium',headless:true,args:['--disable-extensions-except='+dir,'--load-extension='+dir]});
 try{
 const p=ctx.pages()[0];
 await p.goto('chrome://extensions/');
 const ext=p.locator('extensions-item').filter({hasText:'Auto HD for Sketchy'});
 await ext.waitFor({timeout:6000});
 const id=await ext.getAttribute('id');
 assert(id);
 const popup=await ctx.newPage();
 await popup.goto('chrome-extension://'+id+'/popup.html');
 const toggle=popup.locator('#enabled');
 await popup.waitForFunction(()=>document.querySelector('#enabled').checked);
 await p.bringToFront();
 await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:`<div class="vjs-quality-menu-wrapper"><div class="vjs-menu-content">
 <button class="vjs-menu-item">360p</button><button class="vjs-menu-item">556p</button><button class="vjs-menu-item" disabled>1080p</button></div></div>
 <script>window.selected='Auto';document.onclick=e=>window.selected=e.target.innerText;window.hls={levels:[{height:720},{height:1080}],nextLevel:-1}</script>`}));
 await p.goto('https://example.org/');
 assert.equal(await p.evaluate(()=>selected),'Auto');
 await p.goto('https://app.sketchy.com/test');
 const selected=()=>p.waitForFunction(()=>window.selected==='556p',null,{timeout:5000});
 await selected();
 const status=async (state,value)=>popup.waitForFunction(([s,v])=>
   document.getElementById('state').textContent===s && document.getElementById('resolution').textContent===v,
   [state,value],{timeout:7500});
 await status('No visible video','');
 await p.evaluate(async()=>{
   const canvas=document.createElement('canvas');
   const video=document.createElement('video');
   video.muted=true;
   document.body.append(video);
   window.testVideo=video;
   window.draw=h=>{
     canvas.width=Math.round(h*16/9);canvas.height=h;
     canvas.getContext('2d').fillRect(0,0,canvas.width,h);
   };
   draw(360);
   video.srcObject=canvas.captureStream(15);
   setInterval(()=>canvas.getContext('2d').fillRect(0,0,10,10),100);
   await video.play();
 });
 await status('Playing','360p');
 await p.evaluate(()=>draw(556));
 await status('Playing','556p');
 await p.evaluate(()=>testVideo.pause());
 await status('Paused','556p');
 await p.evaluate(()=>testVideo.remove());
 await status('No visible video','');
 console.log('Passed live video size changes, pause and player removal');
 await toggle.uncheck();await popup.waitForFunction(()=>document.querySelector('#hint').textContent.includes('off'));
 await p.reload();await p.waitForTimeout(2800);assert.equal(await p.evaluate(()=>selected),'Auto');
 await toggle.check();await p.bringToFront();await selected();
 await p.evaluate(()=>{document.querySelector('div').remove();document.dispatchEvent(new Event('loadedmetadata'))});
 await p.waitForFunction(()=>window.hls.nextLevel===1,null,{timeout:4000});
 console.log('Passed Chrome',ctx.browser().version(),'scope, 556p selection, disabled option, preference persistence, re-enable and HLS');
 }finally{await ctx.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

