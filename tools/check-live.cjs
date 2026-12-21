// Read-only smoke test on the public studio. Run with Chrome and playwright-core.
const {chromium} = require('playwright-core');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const base = 'https://jollychubbystudio.com';
const slug = 'dude-thats-my-sushi';
const launch = '/' + slug + '/';
const covers = {"480":"/assets/covers/games/dude-thats-my-sushi.480.a8267f258524.webp","960":"/assets/covers/games/dude-thats-my-sushi.960.5a1fdb3c33e7.webp"};
const releaseFiles = {"/dude-thats-my-sushi/art/counter.webp":"00c7129651439b730d5512438cc241c64891d6b5","/dude-thats-my-sushi/art/title.webp":"71ce7742d09c64db2e119010a8e7e176a96425c0","/dude-thats-my-sushi/src/audio.js":"74480044313cefadbb03e3349f5517360b1e90d8","/dude-thats-my-sushi/src/hazards.js":"f006f1f445e86279208e9f21d22000534d448efb","/dude-thats-my-sushi/src/interface.js":"8320fa55ef27ec55e84f1a72a2229134b7409b7e","/dude-thats-my-sushi/src/main.js":"84c626800297be625cd5ea328977651f221f541c","/dude-thats-my-sushi/src/plates.js":"3e2665714b72b4bc0da06ba881bfb7ed1aaa3fc1","/dude-thats-my-sushi/src/race.js":"cd3502f162cf157e7c69b0c4e9a2b3a90a55b369","/dude-thats-my-sushi/src/restaurant.js":"4d8cffbbe6d39a025bc27dddb8cb8d5ce6fc3736","/dude-thats-my-sushi/src/route.js":"af41ce86fabe71489e917083c8b2a2be17a8a5b4","/dude-thats-my-sushi/src/track.js":"dbedd0ddb22947e5b31fd2a7044bfcc696753573","/dude-thats-my-sushi/src/view.js":"8b38e05c87d8fdd2aac7208e8a40fd27deed0f3b","/dude-thats-my-sushi/vendor/Barlow-Condensed-OFL.txt":"d2f2fc55612e4559208ad05e8c6ec617e79ba333","/dude-thats-my-sushi/vendor/LICENSE-three.txt":"5303437e406ed22d8cb0b4c12398870792a25878","/dude-thats-my-sushi/vendor/Space-Grotesk-OFL.txt":"d5666d70873cb905b4421d2c0d2e60747aae8573","/dude-thats-my-sushi/vendor/barlow.woff2":"33c8a26ee2cd79dc94efb1b5a0364b250693d47e","/dude-thats-my-sushi/vendor/space.woff2":"44604a0bdd675b19330a3a2ffe87d74aed261efb","/dude-thats-my-sushi/vendor/three.min.js":"b14f47c0908bab15e890b468d53bb07db0be3a18"};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
(async()=>{
  const browser = await chromium.launch({channel:'chrome', headless:true,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}, locale:'en-US', reducedMotion:'reduce'});
    page.setDefaultTimeout(100000);
    const errors = [];
    page.on('pageerror', err=>errors.push(err.message));
    page.on('console', msg=>{ if(msg.type()==='error' && /shader|webgl/i.test(msg.text())) errors.push(msg.text().slice(0,240)); });
    const card = page.locator('a[data-project="'+slug+'"]');
    const image = card.locator('img');
    for (let i = 0; i < 14; i++) {
      const home = await page.goto(base + '/' + (i ? '?release='+Date.now() : ''),{waitUntil:'domcontentloaded',timeout:30000});
      if (home.ok() && await card.count()===1) break;
      console.log('Waiting for catalog',home.status(),i);
      await wait(6000);
    }
    assert.equal(await card.count(), 1);
    assert.equal(await card.getAttribute('href'),launch);
    assert.equal(await card.locator('h2').textContent(),"Dude, That's My Sushi!");
    assert.equal(await card.locator('h2').getAttribute('data-zh'),'老兄，那是我的壽司！');
    await card.scrollIntoViewIfNeeded();
    const current = await image.evaluate(async img=>{ await img.decode();return img.currentSrc; });
    assert.ok(Object.values(covers).includes(new URL(current).pathname));
    console.log('Live catalog and bilingual headings OK',current);
    for(const [w,path] of Object.entries(covers)){
      const res = await page.request.get(base+path);
      assert.ok(res.ok());
      const sha = crypto.createHash('sha256').update(await res.body()).digest('hex').slice(0,12);
      assert.ok(path.includes(sha));
      const size = await page.evaluate(async path=>{const i=new Image();i.src=path;await i.decode();return [i.naturalWidth,i.naturalHeight]},path);
      assert.deepEqual(size,[Number(w),Number(w)*9/16]);
      console.log('Live cover verified',w,sha);
    }
    const preview = await image.screenshot({type:'jpeg',quality:90,animations:'disabled'});
    for (const row of preview.toString('base64').match(/.{1,3400}/g)) console.log('PREVIEW '+row);
    const detail=await browser.newPage();
    const landing=await detail.goto(base+'/games'+launch,{waitUntil:'domcontentloaded'});
    assert.ok(landing.ok());
    assert.equal(await detail.locator('.primary-action').getAttribute('href'),launch);
    assert.equal(await detail.locator('meta[property="og:image"]').getAttribute('content'),base+covers[960]);
    await detail.close();
    console.log('Live detail link and social image OK');
    await Promise.all([page.waitForURL(base+launch,{waitUntil:'domcontentloaded'}),card.click()]);
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),base+covers[960]);
    const action = name=>page.locator('#act-'+name);
    await action('race').waitFor();
    await action('next').click();
    await page.locator('#status').filter({hasText:'TAMAGO'}).waitFor({state:'attached'});
    console.log('Live launch and Tamago selection OK');
    await action('race').click();
    await action('pause').waitFor();
    await page.waitForFunction(()=>document.getElementById('status').textContent==='Go!');
    console.log('Live race passed countdown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('p');
    await action('resume').waitFor();
    await action('choose').click();
    await action('race').waitFor();
    console.log('Live race, pause, return OK');
    assert.deepEqual(errors, []);
    for(const [path,sha] of Object.entries(releaseFiles)) {
      const res=await page.request.get(base+path);
      assert.ok(res.ok(),path);
      const buf=await res.body();
      assert.equal(crypto.createHash('sha1').update('blob '+buf.length+String.fromCharCode(0)).update(buf).digest('hex'),sha,path);
    }
    console.log('All',Object.keys(releaseFiles).length,'live runtime files match the approved build');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
