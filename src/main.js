(async function(){
  'use strict';
  const {Race,course}=SushiRace;
  const $=id=>document.getElementById(id);
  const hud=$('hud'),world=$('world'),background=$('background'),poster=$('poster'),controls=$('controls'),main=$('game');
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('sushi4.'+key)??'null')??fallback;}catch{return fallback;}};
  const save=(k,v)=>{try{localStorage.setItem('sushi4.'+k,JSON.stringify(v));}catch{}};
  const {languages,translate,names,zones}=SushiText;
  const supports=lang=>languages.some(l=>l.code===lang);
  function initialLanguage(){
    const requested=new URL(location.href).searchParams.get('lang');
    if(supports(requested))return requested;
    const saved=read('lang',null);
    if(supports(saved))return saved;
    // The original release only stored a boolean after an explicit switch.
    const legacy=read('zh',null);
    if(typeof legacy==='boolean')return legacy?'zh-Hant':'en';
    return /^ja(-|$)/i.test(navigator.language)?'ja':'en';
  }
  const sound=SushiAudio(),ui=makeUI(hud,poster,$('logo'));
  const S={mode:'choose',race:null,id:0,hover:'',t:0,turn:0,held:{},count:0,roll:0,
    canFull:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),
    muted:read('muted',false),lang:initialLanguage(),best:read('best',0),newBest:false,
    calm:matchMedia('(prefers-reduced-motion: reduce)').matches,touch:matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0};
  sound.mute(S.muted);
  let width,height,pixel,renderer,view,stamp='',lastTime=0,accum=0,dirty=true,jumpQueued=false,drag=null,quality=1,lowFrames=0,cleanFrames=0,startStamp=0;
  const down=new Map(),keys=new Set();
  const raceMode=()=>['race','countdown'].includes(S.mode);
  const running=()=>raceMode()||S.mode==='rollout';
  const say=s=>$('status').textContent=s;
  const label=(en,zh,ja)=>translate(S.lang,en,zh,ja);
  const announcePause=()=>say(label('Paused','暫停','一時停止中'));
  const release=()=>{keys.clear();down.clear();S.held={};jumpQueued=false;drag=null;};
  const fail=err=>{
    console.error(err);$('boot').hidden=false;
    $('boot').textContent=label('The 3D view could not start. Please open this file in a WebGL-enabled browser and reload.','無法啟動 3D 畫面。請在支援 WebGL 的瀏覽器中重新開啟遊戲。','3D画面を表示できませんでした。WebGL対応のブラウザで開き直してください。');
  };
  function setMode(m){
    S.mode=m;dirty=true;stamp='';S.hover='';release();lastTime=0;accum=0;
    const music=m==='results'?(S.race.result.outcome==='served'?'win':'lose'):m==='pause'?'pause':running()?m==='countdown'?'countdown':'race':m==='loading'?'pause':'menu';
    sound.mode(music);
    if(m==='choose'){S.slide=0;S.turn=0;S.race=null;announcePlate();}
    if(m==='pause')announcePause();
    
    if(m==='results'){
      const r=S.race.result;
      S.newBest=r.score>S.best;
      if(S.newBest){S.best=r.score;save('best',S.best);}
      say(label('Place '+r.place+'. '+r.integrity+' percent fresh. Score '+r.score,'第 '+r.place+' 名，新鮮度 '+r.integrity+'%，分數 '+r.score,
        r.place+'位、鮮度'+r.integrity+'％、スコア'+r.score+'点。'));
    }
  }
  function announcePlate(){
    const hint=S.touch?label('. Tap Roll Out to race.','，點選「出發」開始比賽。','。「スタート」をタップ。')
      :label('. Press Enter to race.','，按 Enter 出發。','。Enterキーでスタート。');
    say(label(...names[S.id])+hint);
  }
  function pick(i){
    let n=(i+5)%5;S.dir=(n-S.id+5)%5>2?-1:1;S.slide=S.calm?0:.28;S.id=n;S.turn=0;stamp='';dirty=true;sound.fx('select');announcePlate();
  }
  function resizeGL(){
    if(!renderer)return;
    const target=Math.min(pixel,Math.sqrt(2450000/(width*height)))*quality;
    renderer.setPixelRatio(target);renderer.setSize(width,height,false);
  }
  function resize(){
    width=main.clientWidth||innerWidth;height=main.clientHeight||innerHeight;
    pixel=Math.min(window.devicePixelRatio||1,2.25,Math.sqrt(5000000/(width*height)));
    for(let layer of [hud,background]){layer.width=Math.round(width*pixel);layer.height=Math.round(height*pixel);}
    stamp='';dirty=true;resizeGL();
  }
  function setup(){
    if(!renderer){
      renderer=new THREE.WebGLRenderer({canvas:world,alpha:true,antialias:true,powerPreference:'high-performance'});
      renderer.outputEncoding=THREE.sRGBEncoding;
      renderer.physicallyCorrectLights=true;renderer.autoClear=false;
      renderer.setClearColor(0x000000,0);resizeGL();
      view=makeView(renderer);
    }
  }
  function message(value,color,duration=.85){
    S.note={value,color,until:S.race.time+duration};say(value);
  }
  function onEvent(name,value,material){
    sound.fx(name,value,material);const p=S.race.me;
    switch(name){
      case 'pass':view.spray(p,10);break;
      case 'hit':if(material==='soy'){message(label('SOY SLIP!','醬油打滑！','しょうゆでスリップ！'),'#ffc062');break;}view.spray(p,67);message('−'+value+'%  '+label('IMPACT','碰撞','衝突！'),'#ff9863',.75);break;
      case 'repair':message(value?'+'+value+'%  '+label('FRESHNESS','新鮮度','鮮度'):label('FRESH!','新鮮滿點！','鮮度満タン！'),'#59ffb2');break;
      case 'pad':message(label('WASABI RUSH!','山葵衝刺！','わさびブースト！'),'#b4ff65',.8);break;
      case 'jump':if(value)message(label('SUSHI SPIN!','壽司迴旋！','寿司スピン！'));break;
      case 'land':view.spray(p,46);break;
      case 'gate':message('0'+(value+1)+'   /   '+label(...zones[value]),null,1.45);break;
      case 'alert':message(label('LAST ORDER!','最後點餐！','ラストオーダー！'),'#ff6932',1.5);break;
    }
  }
  function prepare(to){
    const tag=++startStamp;
    setMode('loading');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(tag!==startStamp||S.mode!=='loading')return;
      try{
        setup();
        if(to==='choose'){setMode('choose');return;}
        S.race=new Race(S.id,onEvent,SushiRoute);S.note=null;S.roll=0;
        view.reset(S.race);
        S.count=3;setMode('countdown');sound.fx('beep');
        if(document.hidden)setMode('pause');
      }catch(err){fail(err);}
    }));
  }
  function togglePause(){
    if(raceMode())setMode('pause');
    else if(S.mode==='pause')setMode(S.count>0?'countdown':'race');
  }
  const holdable=['left','right','boost','jump','brake'];
  function handle(id){
    if(id==='mute'){S.muted=!S.muted;sound.mute(S.muted);save('muted',S.muted);dirty=true;return;}
    if(id.startsWith('lang-')){
      const lang=id.slice(5);
      if(!supports(lang))return;
      save('lang',lang);
      const url=new URL(location.href);
      if(url.searchParams.has('lang')&&url.searchParams.get('lang')!==lang){
        url.searchParams.set('lang',lang);
        try{history.replaceState(history.state,'',url);}catch{} // Some file: viewers disallow URL changes.
      }
      if(lang!==S.lang){
        S.lang=lang;S.note=null;language();dirty=true;sound.fx('select');
        if(S.mode==='pause')announcePause();else announcePlate();
      }
      return;
    }
    if(id==='full'){
      if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen)?.call(document)?.catch?.(()=>{});
      else (main.requestFullscreen||main.webkitRequestFullscreen)?.call(main)?.catch?.(()=>{});
      return;
    }
    if(id==='pause'||id==='resume'){togglePause();return;}
    if(id==='back'){
      if(S.mode==='pause'){togglePause();return;}
      if(['help','results'].includes(S.mode))setMode('choose');
      return;
    }
    if(id==='home'){setMode('choose');return;}
    if(id==='help'){setMode('help');sound.fx('select');return;}
    if(id==='choose'){sound.fx('accept');renderer?setMode('choose'):prepare('choose');return;}
    if(id==='race'||id==='restart'){sound.fx('accept');prepare('countdown');return;}
    if(S.mode==='choose'){
      if(id.startsWith('plate')||id.startsWith('dot'))pick(+id.slice(-1));
      else if(id==='prev'||id==='next')pick(S.id+(id==='prev'?-1:1));
    }
  }
  function language(){
    document.documentElement.lang=S.lang;
    const title=label("Dude, That's My Sushi!",'老兄，那是我的壽司！','おい、それ俺の寿司だぞ！');
    document.title=title;
    main.setAttribute('aria-label',title);
    $('title').textContent=title;
    $('boot').textContent=title;
    controls.setAttribute('aria-label',label('Game controls','遊戲操作','ゲーム操作'));
    $('guide').textContent=label('Choose a plate and race to VIP Booth 4. Steer with left and right, jump with up, brake with down and hold Space to boost. Press Escape to pause. Press M to mute.','選擇壽司後前往 VIP 4 號桌。左右鍵操控，上鍵跳躍，下鍵煞車，按住空白鍵加速。Esc 暫停，M 靜音。',
      S.touch?'お皿を選んで90秒以内にVIP席の4番卓へ。画面左の矢印で左右に移動。ブレーキとジャンプは画面下のボタン。わさびブーストは長押し。画面上部のボタンで一時停止。'
      :'お皿を選んで90秒以内にVIP席の4番卓へ。左右キーで移動、上キーでジャンプ、下キーでブレーキ。スペースキーを押し続けるとわさびブースト。Escキーで一時停止、Mキーで消音。');
  }
  function held(){
    S.held={};
    for(let action of down.values())S.held[action]=true;
    for(let k of keys)S.held[keymap[k]]=true;
    dirty=true;
  }
  const keymap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',ArrowUp:'jump',KeyW:'jump',Space:'boost',ShiftLeft:'boost',ShiftRight:'boost'};
  function sync(buttons){
    const keep=new Set(buttons.map(b=>b.id));
    for(let el of [...controls.children])if(!keep.has(el.dataset.id))el.remove();
    for(let b of buttons){
      let el=$('act-'+b.id);
      if(!el){
        el=document.createElement('button');el.id='act-'+b.id;el.dataset.id=b.id;
        el.type='button';controls.append(el);
        el.onpointerenter=e=>{if(e.pointerType!=='touch'){S.hover=b.id;dirty=true;}};
        el.onpointerleave=()=>{if(S.hover===b.id){S.hover='';dirty=true;}};
        el.onpointerdown=e=>{
          sound.unlock();
          if(!holdable.includes(b.id)||!raceMode())return;
          e.preventDefault();el.setPointerCapture(e.pointerId);
          down.set(e.pointerId,b.id);if(b.id==='jump')jumpQueued=true;held();
        };
        el.onlostpointercapture=e=>{if(down.delete(e.pointerId))held();};
        el.onclick=e=>{if(e.detail)el.blur();sound.unlock();handle(b.id);};
      }
      if(el.getAttribute('aria-label')!==b.label)el.setAttribute('aria-label',b.label);
      const css='left:'+b.x+'px;top:'+b.y+'px;width:'+b.w+'px;height:'+b.h+'px';
      if(el.dataset.geo!==css){el.style.cssText=css;el.dataset.geo=css;}
      if(b.id.startsWith('lang-')){
        const lang=b.id.slice(5),pressed=String(S.lang===lang);
        if(el.lang!==lang)el.lang=lang;
        if(el.getAttribute('aria-pressed')!==pressed)el.setAttribute('aria-pressed',pressed);
      }
      if(b.id.startsWith('plate'))el.setAttribute('aria-pressed',+b.id.slice(-1)===S.id?'true':'false');
    }
  }
  function draw(dt){
    const race=running()||S.mode==='pause'||S.mode==='results';
    const selecting=S.mode==='choose';
    world.hidden=!(race||selecting);background.hidden=!(selecting||S.mode==='help');
    const {buttons,models}=ui.render(S,width,height);
    if(selecting){
      const id=[width,height].join('.');
      if(stamp!==id){ui.backdrop(background);stamp=id;}
      renderer.setClearColor(0,0);renderer.clear();
      models.forEach(m=>view.preview(...m));
    }else if(race){
      renderer.clear();view.draw(S.race,dt,S.calm,S.roll,quality,S.lang);
    }
    sync(buttons);dirty=false;
  }
  function tick(now){
    const dt=lastTime?Math.min(.1,Math.max(0,(now-lastTime)*.001)):0;lastTime=now;
    if(!document.hidden){
      S.t+=dt;if(S.slide>0)S.slide=Math.max(0,S.slide-dt);
      if(S.mode==='countdown'){
        const before=Math.ceil(S.count);S.count=Math.max(0,S.count-dt);
        if(S.count<=0){S.mode='race';sound.mode('race');sound.fx('go');say(label('Go!','出發！','出発！'));}
        else if(before!==Math.ceil(S.count))sound.fx('beep');
      }
      if(S.mode==='race'){
        const input={axis:(S.held.right?1:0)-(S.held.left?1:0),brake:S.held.brake,jump:jumpQueued,boost:S.held.boost};
        accum+=dt;
        for(;accum>=1/120&&!S.race.finished;accum-=1/120){
          S.race.step(1/120,input);jumpQueued=false;input.jump=false;
        }
        const p=S.race.me;
        sound.tick(p.speed,p.lean,p.onBoost||p.surge>0,p.s/course.finish);
        if(S.race.finished){
          S.mode='rollout';S.delay=.85;release();sound.mode('pause');
        }
        if(dt>.031)lowFrames++;else lowFrames=Math.max(0,lowFrames-1);
        if(dt<.019)cleanFrames++;else cleanFrames=0;
        if(lowFrames>=24&&quality>.63){quality=Math.max(.62,quality-.13);lowFrames=cleanFrames=0;resizeGL();}
        if(cleanFrames>280&&quality<1){quality=Math.min(1,quality+.08);cleanFrames=0;resizeGL();}
      }
      if(S.mode==='rollout'){
        S.delay-=dt;
        if(S.race.result.outcome==='served')S.roll=4.2*(1-Math.pow(Math.max(0,S.delay/.85),3));
        if(S.delay<=0)setMode('results');
      }
      if(dirty||running()||S.mode==='choose'&&!S.calm)draw(dt);
    }
    requestAnimationFrame(tick);
  }
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.code;
    if(key==='Tab')return;
    if((key==='Space'||key==='Enter')&&e.target.tagName==='BUTTON'&&!raceMode()&&e.target.matches(':focus-visible'))return;
    if(![...Object.keys(keymap),'Escape','Enter','KeyP','KeyM','KeyF','KeyH','Digit1','Digit2','Digit3','Digit4','Digit5'].includes(key))return;
    e.preventDefault();sound.unlock();if(e.repeat)return;
    if(key==='KeyM'){handle('mute');return;}
    if(key==='KeyF'&&S.canFull){handle('full');return;}
    if(key==='Escape'||key==='KeyP'){raceMode()||S.mode==='pause'?togglePause():handle('back');return;}
    if(raceMode()){
      if(keymap[key]){
        keys.add(key);if(keymap[key]==='jump')jumpQueued=true;held();
      }return;
    }
    if(key==='KeyH'&&S.mode==='choose'){handle('help');return;}
    if(key==='Enter'||key==='Space'){
      const id={help:'choose',choose:'race',results:'restart',pause:'resume'}[S.mode];
      if(id)handle(id);return;
    }
    if(S.mode==='choose'){
      if(keymap[key]==='left'||keymap[key]==='right')handle(keymap[key]==='left'?'prev':'next');
      if(key.startsWith('Digit'))pick(Number(key[5])-1);
    }
  });
  addEventListener('keyup',e=>{if(keys.delete(e.code))held();});
  addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'&&!S.touch){S.touch=true;dirty=true;}
    if(S.mode==='choose'&&e.target===controls){
      drag={x:e.clientX,orig:S.turn,id:e.pointerId};controls.setPointerCapture(e.pointerId);
    }
  });
  addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){S.turn=drag.orig+(e.clientX-drag.x)*.013;dirty=true;}});
  function lift(e){if(drag?.id===e.pointerId)drag=null;if(down.delete(e.pointerId))held();}
  addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
  function suspend(){release();if(raceMode())togglePause();lastTime=0;}
  addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    sound.mute(document.hidden||S.muted);lastTime=0;dirty=true;
  });
  world.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend();});
  world.addEventListener('webglcontextrestored',()=>{renderer=null;setup();if(S.race)view.reset(S.race);dirty=true;});
  addEventListener('resize',resize);
  try{
    language();
    await Promise.all([poster.decode(),$('logo').decode(),document.fonts.load('800 64px Barlow').catch(()=>{}),document.fonts.load('800 24px Space').catch(()=>{})]);
    resize();setup();setMode('choose');$('boot').hidden=true;requestAnimationFrame(tick);
  }catch(err){fail(err);}
})();
