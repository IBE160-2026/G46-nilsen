// Real headless mobile touch emulation and Chrome printable PDF from actual UI.
// No real users or provider calls, physical device review still required.
// Strict sensor path in the ACTUAL browser UI + local deterministic demo server.
// No external AI, real accounts, third-party data, or production deployment.
const assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const {spawn,execFileSync} = require("node:child_process");

const ROOT=path.resolve(__dirname,".."), PORT=33471, DEBUG=33472;
const BASE="http://127.0.0.1:"+PORT+"/";
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"sensor-journey-chrome-"));
const procs=[];let socket=null;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function start(exe,args,env={}){
  const p=spawn(exe,args,{cwd:ROOT,env:{...process.env,...env},stdio:["ignore","pipe","pipe"]});
  let tail="";
  for(const stream of [p.stdout,p.stderr]) stream.on("data",c=>tail=(tail+String(c)).slice(-3500));
  p.tail=()=>tail;procs.push(p);return p;
}
function browser(){
  for(const b of [process.env.CHROME_BIN,"google-chrome","google-chrome-stable","chromium","chromium-browser"].filter(Boolean)){
    try{return execFileSync("which",[b],{encoding:"utf8"}).trim();}catch{}
  }
  throw Error("Actual Chromium/Chrome is required for user-journey acceptance");
}
async function ready(url,process,seconds=30){
  for(let i=0;i<seconds*10;i++){
    if(process.exitCode!==null)throw Error("Process exited "+process.exitCode+" "+process.tail());
    try{const r=await fetch(url,{signal:AbortSignal.timeout(800)});if(r.ok)return;}catch{}
    await sleep(100);
  }
  throw Error("Endpoint timeout "+url+" "+process.tail());
}
async function connect(url){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(url),pending=new Map();let seq=0;
    ws.addEventListener("open",()=>{
      socket=ws;
      resolve({send(method,params={}){
        const id=++seq;
        return new Promise((ok,fail)=>{
          pending.set(id,{ok,fail});ws.send(JSON.stringify({id,method,params}));
          setTimeout(()=>{if(pending.has(id)){pending.delete(id);fail(Error("CDP timeout "+method));}},15000).unref?.();
        });
      }});
    });
    ws.addEventListener("error",reject);
    ws.addEventListener("message",event=>{
      const x=JSON.parse(event.data),task=pending.get(x.id);
      if(!task)return;pending.delete(x.id);
      if(x.error)task.fail(Error(JSON.stringify(x.error)));else task.ok(x.result);
    });
    ws.addEventListener("close",()=>{for(const p of pending.values())p.fail(Error("CDP closed"));pending.clear();});
  });
}
async function js(cdp,expression){
  const x=await cdp.send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
  if(x.exceptionDetails)throw Error("Browser exception: "+JSON.stringify(x.exceptionDetails));
  return x.result?.value;
}
async function wait(cdp,expression,meaning){
  for(let i=0;i<160;i++){
    if(await js(cdp,"Boolean("+expression+")"))return;
    await sleep(100);
  }
  const state=await js(cdp,"({view:[...document.querySelectorAll('.view.active-view')].map(x=>x.id),profile:document.querySelector('#profile-name')?.textContent,logs:window.__sensorCalls,errors:window.__sensorErrors,notes:document.querySelector('#privacy-check')?.textContent,thinking:document.querySelector('#ai-thinking')?.textContent})");
  throw Error("Timed out waiting for "+meaning+": "+JSON.stringify(state));
}
async function serverHistory(){
  const r=await fetch(BASE+"api/history",{signal:AbortSignal.timeout(3000)});
  assert.equal(r.status,200);return (await r.json()).items;
}
const caseText="En medarbeider har hatt flere korte fraværsperioder. Jeg ønsker å avklare en god oppfølging i arbeidshverdagen.";
const followupQuestion="Hvordan følger jeg opp dersom medarbeideren er uenig?";

async function setMobile(cdp,width,height) {
  await cdp.send("Emulation.setDeviceMetricsOverride",{width,height,screenWidth:width,
    screenHeight:height,deviceScaleFactor:2,mobile:true});
  await cdp.send("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:1});
}
async function touch(cdp,selector) {
  // showView schedules its scroll in requestAnimationFrame. Wait until that
  // frame has run before selecting a touch coordinate for the new view.
  // This does not replace the physical hit-test or real CDP touch events.
  await js(cdp,"new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))");
  let value={error:"not hit-tested"};
  // Real taps do not need the geometric center of a card to be visible.
  // On a phone, the last card may be only partially visible near the bottom.
  // Pick the midpoint of the VISIBLE portion, then verify elementFromPoint.
  // Retry while scroll/layout is settling; do not replace touch with .click().
  for(let attempt=0;attempt<8;attempt++){
    await js(cdp,"(()=>{const el=document.querySelector("+JSON.stringify(selector)+");"+
      "if(el)el.scrollIntoView({behavior:'instant',block:"+
      JSON.stringify(attempt%2===0?"center":"start")+",inline:'nearest'})})()");
    await sleep(140);
    value=await js(cdp,"(()=>{const el=document.querySelector("+JSON.stringify(selector)+");"+
      "if(!el)return {error:'missing'};const r=el.getBoundingClientRect();"+
      "const visibleTop=Math.max(r.top,56),visibleBottom=Math.min(r.bottom,window.innerHeight-18);"+
      "const x=Math.min(window.innerWidth-8,Math.max(8,r.left+r.width/2));"+
      "const y=(visibleTop+visibleBottom)/2;"+
      "const visibleHeight=visibleBottom-visibleTop;"+
      "const hit=visibleHeight>18?document.elementFromPoint(x,y):null;"+
      "return {x,y,visibleHeight,rect:{top:r.top,bottom:r.bottom,width:r.width,height:r.height},"+
      "blocker:hit?.tagName+'#'+(hit?.id||''),viewport:window.innerHeight,"+
      "found:!!(hit&&(hit===el||el.contains(hit)))}})()");
    if(value.found)break;
  }
  assert.ok(value.found,"Touch target blocked or not sufficiently visible: "+selector+" "+JSON.stringify(value));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:value.x,y:value.y}]});
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
}
(async()=>{
  const demo=start(process.execPath,["scripts/sensor-demo.js"],{PORT:String(PORT),HOST:"127.0.0.1",NODE_ENV:"test"});
  await ready(BASE+"api/public-config",demo);
  const chrome=start(browser(),[
    "--headless=new","--no-sandbox","--disable-gpu","--disable-dev-shm-usage",
    "--disable-background-networking","--no-first-run","--no-default-browser-check",
    "--remote-debugging-port="+DEBUG,"--user-data-dir="+path.join(tmp,"profile"),"about:blank"
  ]);
  await ready("http://127.0.0.1:"+DEBUG+"/json/version",chrome,40);
  const targets=await (await fetch("http://127.0.0.1:"+DEBUG+"/json/list")).json();
  const page=targets.find(t=>t.type==="page");assert.ok(page?.webSocketDebuggerUrl);
  const cdp=await connect(page.webSocketDebuggerUrl);
  await cdp.send("Page.enable");await cdp.send("Runtime.enable");
  await cdp.send("Network.enable");await cdp.send("Network.setBypassServiceWorker",{bypass:true});
  await cdp.send("Page.addScriptToEvaluateOnNewDocument",{
    source:"window.__mobileErrors=[];window.addEventListener('error',e=>window.__mobileErrors.push(e.message));window.addEventListener('unhandledrejection',e=>window.__mobileErrors.push(String(e.reason)));"
  });
  for(const [width,height] of [[320,700],[390,844],[768,1024]]) {
    await setMobile(cdp,width,height);
    await cdp.send("Page.navigate",{url:BASE+"?mobile-print="+width});
    await wait(cdp,"document.readyState==='complete' && document.querySelector('#profile-name')?.textContent?.includes('Sensor demo')","mobile login at "+width);
    await wait(cdp,"document.querySelector('#topic-grid [data-topic-id]')","topics rendered "+width);
    const layout=await js(cdp,"(()=>{const r=document.querySelector('#profile-button').getBoundingClientRect();return {width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,visual:window.visualViewport.width,profile:{left:r.left,right:r.right},errors:window.__mobileErrors}})()");
    assert.ok(Math.abs(layout.visual-width)<3,"Broken real mobile viewport: "+JSON.stringify(layout));
    assert.ok(layout.scroll-layout.width<=2,"Horizontal overflow "+width+": "+JSON.stringify(layout));
    assert.ok(layout.profile.left>=-1&&layout.profile.right<=width+1,"Profile off-screen "+width+": "+JSON.stringify(layout));
    assert.deepEqual(layout.errors,[],"Mobile JavaScript exception "+width);
    console.log("Mobile viewport "+width+" x "+height+": no horizontal document overflow, profile visible: PASS");

    // Open the real homepage hero illustration. Text embedded in the image
    // must stay visible; the close control must never cover the image.
    await js(cdp, "document.querySelector('#home-view .hero-visual img').click()");
    await wait(cdp,"document.querySelector('#image-preview-dialog')?.open","image preview at "+width);
    await wait(cdp,"document.querySelector('#image-preview-dialog-image')?.complete && document.querySelector('#image-preview-dialog-image')?.naturalWidth>0","image pixels loaded at "+width);
    const preview=await js(cdp,`(()=>{
      const dialog=document.querySelector('#image-preview-dialog');
      const image=document.querySelector('#image-preview-dialog-image');
      const media=dialog.querySelector('.image-preview-dialog-media');
      const close=dialog.querySelector('#image-preview-dialog-close');
      const d=dialog.getBoundingClientRect(),i=image.getBoundingClientRect();
      const m=media.getBoundingClientRect(),b=close.getBoundingClientRect();
      return {complete:image.complete,naturalWidth:image.naturalWidth,
        viewport:{width:innerWidth,height:innerHeight},
        dialog:{left:d.left,right:d.right,top:d.top,bottom:d.bottom},
        image:{left:i.left,right:i.right,top:i.top,bottom:i.bottom,width:i.width,height:i.height},
        media:{left:m.left,right:m.right,top:m.top,bottom:m.bottom},
        close:{top:b.top,bottom:b.bottom}};
    })()`);
    assert.ok(preview.complete&&preview.naturalWidth>0,"Image preview failed to load at "+width+": "+JSON.stringify(preview));
    assert.ok(preview.image.width>0&&preview.image.height>0,"Empty enlarged image at "+width);
    assert.ok(preview.dialog.top>=-1&&preview.dialog.bottom<=height+1,"Preview dialog off-screen at "+width+": "+JSON.stringify(preview));
    assert.ok(preview.image.left>=preview.media.left-1&&preview.image.right<=preview.media.right+1&&
      preview.image.top>=preview.media.top-1&&preview.image.bottom<=preview.media.bottom+1,
      "Image clipped by preview container at "+width+": "+JSON.stringify(preview));
    assert.ok(preview.close.bottom<=preview.image.top+1,"Close button overlays image text at "+width+": "+JSON.stringify(preview));
    await js(cdp,"document.querySelector('#image-preview-dialog-close').click()");
    assert.equal(await js(cdp,"document.querySelector('#image-preview-dialog').open"),false,"Close preview at "+width);
    console.log("Image preview "+width+": full illustration inside dialog and no close button overlay: PASS");

  }
  // Desktop browser at roughly half-width: text and image must not overlap.
  for(const width of [700, 768, 850, 900, 1100, 1120, 1280, 1440, 1705, 1920]){
    await cdp.send("Emulation.setDeviceMetricsOverride",{
      width,height:900,screenWidth:width,screenHeight:900,deviceScaleFactor:1,mobile:false
    });
    await cdp.send("Emulation.setTouchEmulationEnabled",{enabled:false});
    await cdp.send("Page.navigate",{url:BASE+"?desktop-hero="+width});
    await wait(cdp,"document.readyState==='complete' && document.querySelector('#home-view .hero-visual img')?.complete","desktop hero "+width);
    for(const collapsed of [false,true]){
      await js(cdp,`(()=>{
        document.querySelector('.sidebar').classList.toggle('sidebar-collapsed',${collapsed});
      })()`);
      await js(cdp,"new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))");
      const hero=await js(cdp,`(()=>{
        const panel=document.querySelector('#home-view .hero-panel');
        const p=panel.querySelector('.hero-copy p[data-content-key="home.hero.intro"]');
        const visual=panel.querySelector('.hero-visual');
        const image=visual.querySelector('img');
        const original=p.textContent;
        const imageRect=image.getBoundingClientRect();
        const panelRect=panel.getBoundingClientRect();
        const overlaps=(a,b)=>a.left<b.right-1 && a.right>b.left+1 &&
          a.top<b.bottom-1 && a.bottom>b.top+1;
        const lines=()=>{
          const range=document.createRange();
          range.selectNodeContents(p);
          return [...range.getClientRects()].filter(x=>x.width>0&&x.height>0)
            .map(x=>({left:x.left,right:x.right,top:x.top,bottom:x.bottom}));
        };
        const normal=lines();
        // Probe long translated/admin text: it must continue below the
        // float in the SAME paragraph and recover the full usable width.
        p.textContent=(original+" ").repeat(8).trim();
        const extended=lines();
        p.textContent=original;
        const beneath=extended.filter(x=>x.top>=imageRect.bottom-1);
        return {
          textNodeCount:panel.querySelectorAll('p[data-content-key="home.hero.intro"]').length,
          duplicateCount:panel.querySelectorAll('.hero-intro-rest,.hero-intro-lead').length,
          visualBeforeCopy:visual.compareDocumentPosition(panel.querySelector('.hero-copy')) & Node.DOCUMENT_POSITION_FOLLOWING,
          panelDisplay:getComputedStyle(panel).display,
          floatSide:getComputedStyle(visual).float,
          imageRatio:imageRect.width/panelRect.width,
          imageAtRight:imageRect.right>=panelRect.right-3,
          imageHeight:imageRect.height,
          normalText:original,normalLines:normal,
          extendedCount:extended.length,
          normalCollision:normal.some(x=>overlaps(x,imageRect)),
          extendedCollision:extended.some(x=>overlaps(x,imageRect)),
          flowsBelowImage:beneath.some(x=>x.right>imageRect.left+10),
          beneathCount:beneath.length,
          screen:document.documentElement.clientWidth
        };
      })()`);
      assert.equal(hero.textNodeCount,1,"Exactly one source introduction is allowed: "+JSON.stringify(hero));
      assert.equal(hero.duplicateCount,0,"No split or duplicated text blocks: "+JSON.stringify(hero));
      assert.ok(hero.visualBeforeCopy,"Photo must precede text in DOM for native floating");
      assert.equal(hero.floatSide,"right","Photo must float right: "+JSON.stringify(hero));
      assert.equal(hero.panelDisplay,"flow-root","Native wrap must own a float formatting context: "+JSON.stringify(hero));
      assert.ok(hero.imageRatio>=.46 && hero.imageAtRight && hero.imageHeight>=215,
        "Original large right-hand image must remain visible: "+JSON.stringify(hero));
      assert.ok(!hero.normalCollision && !hero.extendedCollision,
        "Rendered introduction overlaps photo: "+JSON.stringify(hero));
      assert.ok(hero.flowsBelowImage && hero.beneathCount>=1,
        "Long introduction must continue at FULL width below image: "+JSON.stringify(hero));
      console.log("Desktop hero "+width+" collapsed="+collapsed+": native paragraph wraps around photo: PASS");
    }
  }

  await setMobile(cdp,390,844);
  await cdp.send("Page.navigate",{url:BASE+"?mobile-print=touch"});
  await wait(cdp,"document.querySelector('#topic-grid [data-topic-id=\"fravaer-oppfolging\"]')","touch topic available");
  await touch(cdp,"#topic-grid [data-topic-id=\"fravaer-oppfolging\"]");
  await wait(cdp,"document.querySelector('#topic-view')?.classList.contains('active-view')","touch opened topic");
  await touch(cdp,"#subtopic-grid .subtopic-card");
  await wait(cdp,"document.querySelector('#guidance-view')?.classList.contains('active-view')","touch opened subtopic");
  await js(cdp,"(()=>{const x=document.querySelector('#situation');x.value="+JSON.stringify(caseText)+";x.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#situation-form').requestSubmit()})()");
  await wait(cdp,"!document.querySelector('#prototype-result').hidden && document.querySelectorAll('#structured-guidance .guidance-card').length>=5","mobile guidance");
  const layout=await js(cdp,"({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,errors:window.__mobileErrors})");
  assert.ok(layout.scroll-layout.width<=2,"Mobile advice causes horizontal overflow "+JSON.stringify(layout));
  await js(cdp,"(()=>{const x=document.querySelector('#continue-input');x.value="+JSON.stringify(followupQuestion)+";x.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#continue-form').requestSubmit()})()");
  await wait(cdp,"document.querySelectorAll('#conversation-thread .conversation-turn').length===2","mobile follow-up reply");
  const html=await js(cdp,"(()=>{let html='';const original=window.open;window.open=()=>({document:{write:s=>{html=s},close:()=>{}},focus:()=>{},print:()=>{}});try{document.querySelector('#print-guidance').click()}finally{window.open=original}return html})()");
  assert.ok(html.startsWith("<!doctype html>"),"Actual UI did not generate print markup");
  for(const phrase of ["Forslag til samtalen","Videre råd","Forslag til åpning",followupQuestion,caseText])
    assert.ok(html.includes(phrase),"Print markup missing "+phrase);
  await cdp.send("Page.navigate",{url:"data:text/html;base64,"+Buffer.from(html).toString("base64")});
  await wait(cdp,"document.readyState==='complete' && document.querySelector('h1')?.textContent?.includes('Forslag til samtalen')","printed document loaded");
  await cdp.send("Emulation.setEmulatedMedia",{media:"print"});
  const state=await js(cdp,"({advice:document.querySelectorAll('.advice-section').length,followups:document.querySelectorAll('.followup-item').length,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth})");
  assert.ok(state.advice>=5&&state.followups===1,"Print preview lost advice/follow-up "+JSON.stringify(state));
  assert.ok(state.overflow<=2,"Print HTML horizontally clipped "+JSON.stringify(state));
  const result=await cdp.send("Page.printToPDF",{
    printBackground:true,preferCSSPageSize:true,paperWidth:8.27,paperHeight:11.69,
    marginTop:0.4,marginBottom:0.4,marginLeft:0.35,marginRight:0.35
  });
  assert.equal(typeof result.data,"string","Chrome printToPDF returned no PDF data");
  const pdf=Buffer.from(result.data,"base64");
  assert.ok(pdf.subarray(0,5).toString()==="%PDF-"&&pdf.length>6000,
    "Chromium could not produce nonempty A4 PDF");
  const info=execFileSync("pdfinfo",["-"],{input:pdf,encoding:"utf8",timeout:10000});
  const pages=Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
  assert.ok(Number.isInteger(pages)&&pages>=1&&pages<=8,"Invalid/oversized print PDF, pages="+pages);
  const extracted=execFileSync("pdftotext",["-layout","-","-"],{
    input:pdf,encoding:"utf8",timeout:10000
  });
  for(const phrase of ["Forslag til samtalen","Videre råd","Forslag til åpning","Hvordan følger jeg opp","En medarbeider har hatt"])
    assert.ok(extracted.includes(phrase),"Rendered PDF loses text "+phrase);
  assert.ok(!/undefined|\[object Object\]/.test(extracted),"PDF has serialization artifacts");
  console.log("Mobile touch at 390px: topic, subtopic, advice and follow-up through real Chrome: PASS");
  console.log("Actual print popup -> Chrome print media -> "+pages+" page PDF with extractable main/follow-up text: PASS");
  console.log("Limitations: Mobile device emulation, NOT physical Android; PDF preview, NOT a paper printer test.");
})().catch(e=>{console.error("Mobile/print acceptance FAILED:",e.stack||e);process.exitCode=1;}).finally(()=>{
  try{socket?.close();}catch{}
  for(const p of procs)try{p.kill("SIGTERM");}catch{}
  try{fs.rmSync(tmp,{recursive:true,force:true});}catch{}
});
