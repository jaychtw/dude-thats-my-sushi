// Capture the restaurant with the in-game renderer, omitting the HUD and menu.
const {chromium}=require('playwright-core'),fs=require('node:fs'),crypto=require('node:crypto');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try {
    const page=await browser.newPage({viewport:{width:1600,height:900}});
    const html=fs.readFileSync('Dude-Thats-My-Sushi.html','utf8');
    const end=html.lastIndexOf('<script>');
    if(!html.slice(end).includes('requestAnimationFrame(tick)')) throw Error('unexpected main script');
    let scene=html.slice(0,end)+'</body></html>';
    for(const [from,to] of [
      ['5.44+portrait*2.12+rush*.32','3.51'],['2.32+portrait*.94','1.76+portrait*.94'],
      ['.59+smoothedY','-.37+smoothedY'],
      ['camera.rotation.z+=calm?0:p.lean*.04+kick*.079*cos(t*75)+turn*.14','camera.rotation.z-=.094'],
      ['camera.fov=48+portrait*14+rush*5.4;','camera.fov=47;'],
      ["lo:SushiPlates.create(i,'low')","lo:SushiPlates.create(i,'high')"]
    ]) {
      if(!scene.includes(from))throw Error('camera setup changed at '+from);
      scene=scene.replace(from,to);
    }
    await page.setContent(scene);
    const covers=await page.evaluate(async()=>{
      let seed=14;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const logo=document.getElementById('logo');
      await Promise.all([logo.decode(),document.fonts.load('800 64px Barlow'),document.fonts.load('800 24px Space')]);
      const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
      r.setSize(1600,900);r.outputEncoding=THREE.sRGBEncoding;r.autoClear=false;r.physicallyCorrectLights=true;r.setClearColor(0,0);
      const view=makeView(r);r.resetState();
      const race=new SushiRace.Race(0,undefined,SushiRoute),p=race.me;
      r.clear();view.reset(race);
      race.time=7.32;const chop=race.objects.find(o=>o.type==='chop');chop.x=2.86;chop.trigger=6.29;
      for (const [i,[x,d,lean]] of [[1.73,0,-.63],[-1.65,1.17,.88],[-3.42,3.4,.23],[3.45,3.65,.48],[.1,9,.22],[-2,16,.37],[-3,12,-.53],[2,14,.3]].entries())
        Object.assign(race.racers[i],{x,s:105+d,lean,speed:18});
      for(let i=0;i<120;i++) view.spray({...p,x:p.x+.003*i,s:p.s-.011*i},1,false);
      view.draw(race,.035);
      const canvas=(w)=>{const c=document.createElement('canvas');c.width=w;c.height=w*9/16;return c};
      const surf=canvas(1600),g=surf.getContext('2d');g.drawImage(r.domElement,0,0);
      let grad=g.createRadialGradient(656,483,287,659,483,1050);
      grad.addColorStop(0,'#22070000');grad.addColorStop(.81,'#1a06014a');grad.addColorStop(1,'#190701ab');
      g.fillStyle=grad;g.fillRect(0,0,1600,900);
      grad=g.createRadialGradient(285,100,130,300,90,699);grad.addColorStop(0,'#210701be');grad.addColorStop(1,'#19070000');
      g.fillStyle=grad;g.fillRect(0,0,1600,900);
      g.shadowColor='#170301fc';g.shadowBlur=28;g.shadowOffsetY=14;
      g.drawImage(logo,46,25,885,442.5);g.shadowBlur=8;g.shadowOffsetY=4;g.drawImage(logo,46,25,885,442.5);
      return [480,960].map(w=>{
        const dest=canvas(w),ctx=dest.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(surf,0,0,w,w*9/16);
        return [w,dest.toDataURL('image/webp',.94).split(',')[1]];
      });
    });
    for(const [w,data] of covers){
      const bytes=Buffer.from(data,'base64');
      fs.writeFileSync('sushi-'+w+'.webp',bytes);
      const sha=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12);
      const blob=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
      console.log('WEBP',w,bytes.length,sha,blob);
      // A text representation of the public artwork for the catalog importer.
      for(let i=0;i<data.length;i+=3000)console.log('COVER',w,i,data.slice(i,i+3000));
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
