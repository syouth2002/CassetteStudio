// Regression: preview WAVs retain the source timeline; both callers must skip trim_start.
// Run only through scripts/test-rust-ui-browser.py with its synthetic fixture.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.CASSETTE_PLAYWRIGHT_MODULE);
(async () => {
  const browser = await chromium.launch({headless:true, args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:850},locale:'ja-JP'});
    const base = process.argv[2];
    for (const name of ['cassette_ui.js','cassette_ui_bg.wasm']) {
      await page.route('**/ui/'+name, route => route.fulfill({body:fs.readFileSync(path.join(process.env.CASSETTE_UI_ASSET_DIR,name)),contentType:name.endsWith('.wasm')?'application/wasm':'text/javascript'}));
    }
    // Only the UI snapshot is trimmed; the server's synthetic WAV remains eight seconds.
    await page.route('**/api/library', async route => {
      const response = await route.fetch(), library = await response.json();
      library.tracks = [ {...library.tracks[0],trim_start:2,trim_end:6} ];
      library.collections = [];
      await route.fulfill({json:library});
    });
    await page.addInitScript(() => {
      window.playStarts=[];
      const proto=HTMLMediaElement.prototype, play=proto.play;
      proto.play=function(...args) {
        window.currentAudio=this;
        window.playStarts.push(this.currentTime);
        return play.apply(this,args);
      };
    });
    const click=async(x,y)=>{await page.mouse.click(x,y,{delay:65});await page.waitForTimeout(250)};
    await page.goto(base);
    await page.waitForFunction(()=>!document.getElementById('loading'));
    await page.waitForTimeout(1000);
    await click(670,798);
    await page.waitForFunction(()=>window.playStarts.length===1);
    assert.equal(await page.evaluate(()=>window.playStarts[0]),2,'Normal playback must skip leading silence');
    await page.waitForFunction(()=>window.currentAudio.paused,{},{timeout:7000});
    const end=await page.evaluate(()=>window.currentAudio.currentTime);
    assert.ok(end>=5.9 && end<6.6,`Playback must end at trim_end, got ${end}`);
    await click(711,798);
    await page.mouse.click(360,262,{button:'right'});
    await page.waitForTimeout(250);
    await page.screenshot({path:path.join(process.argv[3],'context.png')});
    await click(410,345);
    await page.screenshot({path:path.join(process.argv[3],'gain.png')});
    await click(323,515);
    await page.waitForFunction(()=>window.playStarts.length===2,{},{timeout:20000});
    assert.equal(await page.evaluate(()=>window.playStarts[1]),2,'Gain audition must skip leading silence');
    console.log('PASS: normal playback and gain audition use trim_start; normal playback stops at trim_end');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});
