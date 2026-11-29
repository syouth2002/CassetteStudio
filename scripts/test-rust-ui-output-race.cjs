// Regression: delayed side response after A/B/A switches. Disposable fixture only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.CASSETTE_PLAYWRIGHT_MODULE);
(async()=>{const b=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});try{
 const p=await b.newPage({viewport:{width:1280,height:850},locale:'ja-JP'}),base=process.argv[2],out=process.argv[3];
 for(const name of ['cassette_ui.js','cassette_ui_bg.wasm'])await p.route('**/ui/'+name,r=>r.fulfill({body:fs.readFileSync(path.join(process.env.CASSETTE_UI_ASSET_DIR,name)),contentType:name.endsWith('.wasm')?'application/wasm':'text/javascript'}));
 let release,entered=false,reads=0;const hold=new Promise(r=>release=r);
 await p.route('**/exports/*-B.wav',async r=>{entered=true;await hold;await r.continue()});
 p.on('request',r=>{if(r.url().includes('/exports/')&&r.method()==='GET')reads++});
 await p.addInitScript(()=>{window.audioPlays=0;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){window.audioPlays++;return play.apply(this,args)}});
 const click=async(x,y)=>{await p.mouse.click(x,y,{delay:65});await p.waitForTimeout(350)};
 await p.goto(base);await p.waitForFunction(()=>!document.getElementById('loading'));await p.waitForTimeout(1000);
 await click(90,330);await click(1180,266);await p.waitForTimeout(3500);
 await click(448,458);for(let i=0;i<50&&!entered;i++)await p.waitForTimeout(100);assert.ok(entered);
 await click(400,458);release();await p.waitForTimeout(1800);
 await p.screenshot({path:path.join(out,'race-returned-a.png')});
 const before=reads;await click(462,541);await p.waitForTimeout(1000);
 await p.waitForFunction(()=>window.audioPlays===1);assert.equal(reads,before,'Returning to cached A must not need another download');
 console.log('PASS: delayed B response cannot evict selected A audio; A remains playable without downloading again');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
