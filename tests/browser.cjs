'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const game=pathToFileURL(path.resolve(__dirname,'../Dude-Thats-My-Sushi.html')).href;

async function smoke(browser,touch){
  const viewport=touch?{width:390,height:844}:{width:960,height:540};
  const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  const errors=[];
  const error=text=>{errors.push(text);console.error(text);};
  page.on('pageerror',e=>error(e.stack||e.message));
  page.on('console',msg=>{
    if(msg.type()==='error'||/shader error|webgl: invalid_|context lost/i.test(msg.text()))error(msg.text());
  });
  page.setDefaultTimeout(120000);
  const button=id=>page.locator('#act-'+id);
  const press=id=>touch?button(id).tap():button(id).click();
  try{
    await page.goto(game);
    await button('race').waitFor();
    const renderer=await page.locator('#world').evaluate(canvas=>{
      const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
      if(!gl||gl.isContextLost())throw new Error('No live WebGL context');
      const info=gl.getExtension('WEBGL_debug_renderer_info');
      return gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER);
    });
    console.log(viewport,renderer);
    const status=page.locator('#status');
    if(touch){
      await press('lang-ja');
      await page.waitForFunction(()=>document.documentElement.lang==='ja');
      await page.reload();
      await button('race').waitFor();
      assert.equal(await button('lang-ja').getAttribute('aria-pressed'),'true');
      assert.equal(await button('help').getAttribute('aria-label'),'遊び方');
      await press('help');
      await press('choose');
    }
    const initial=await status.textContent();
    if(touch)assert.match(initial,/サーモン/);
    await press('plate4');
    assert.notEqual(await status.textContent(),initial,'direct selection should change the plate');
    await press('next');
    assert.equal(await status.textContent(),initial,'next should wrap from the last plate to the first');
    await press('race');
    await button('pause').waitFor();
    // The game's clock caps elapsed time per frame on slow software renderers.
    // Observe the actual race start rather than sleeping for three wall seconds.
    await page.waitForFunction(s=>document.getElementById('status').textContent===s,touch?'出発！':'Go!');
    if(touch){
      for(const id of ['left','right','brake','jump','boost']){
        const box=await button(id).boundingBox();
        assert.ok(box&&box.width>0&&box.height>0&&box.x>=-1&&box.y>=-1&&
          box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,id+' outside portrait viewport');
      }
      await press('jump');
    }else await page.keyboard.press('ArrowUp');
    await press('pause');
    await button('resume').waitFor();
    assert.equal(await status.textContent(),touch?'一時停止中':'Paused');
    if(touch){
      await press('lang-zh-Hant');
      await page.getByRole('button',{name:'繼續',exact:true}).waitFor();
      await press('lang-ja');
      await page.getByRole('button',{name:'レースに戻る',exact:true}).waitFor();
    }
    assert.deepEqual(errors,[]);
    console.log('Selection, race start, jump and pause passed');
  }finally{await page.close();}
}

(async()=>{
  const browser=await chromium.launch({
    channel:'chrome',headless:true,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{await smoke(browser,false);await smoke(browser,true);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
