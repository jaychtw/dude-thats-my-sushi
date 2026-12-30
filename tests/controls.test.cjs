const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const noop=()=>{};
// Exercise the controller against a fake frame clock. The canvas and renderer
// interfaces are stubs. Gameplay, event routing and layout are the real modules.
function harness(touch,{saved=[],language='en',search=''}={}){
  const elements=new Map(),events={},timers=[],store=new Map(saved),labels=[];
  const paint=new Proxy({
    measureText:()=>({width:300,actualBoundingBoxAscent:100}),
    createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})
  },{get:(o,k)=>o[k]||noop});
  function element(id){
    const e={id,width:1672,height:941,style:{},dataset:{},children:[],attrs:{},
      getContext:()=>paint,clientWidth:touch?390:1366,clientHeight:touch?844:768,
      setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return this.attrs[k];},
      append(child){this.children.push(child);elements.set(child.id,child);child.parent=this;},
      remove(){elements.delete(this.id);this.parent.children=this.parent.children.filter(e=>e!==this);},
      blur:noop,addEventListener:noop,setPointerCapture:noop,decode:async()=>{}
    };
    if(id)elements.set(id,e);return e;
  }
  'hud world game title background poster logo controls guide status boot'.split(' ').forEach(element);
  let current,frames=0;
  const find=id=>elements.get('act-'+id);
  const location=new URL('https://studio.test/sushi/'+search);
  const env={console,URL,location,history:{replaceState(_,__,url){location.href=url.href;}},document:{getElementById:id=>elements.get(id),createElement:()=>element(),documentElement:{},
      fonts:{load:async()=>{}},addEventListener:(k,f)=>events[k]=f},
    localStorage:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)},matchMedia:q=>({matches:touch&&q.includes('coarse')}),
    navigator:{language,maxTouchPoints:touch?2:0},
    requestAnimationFrame:cb=>timers.push(cb),addEventListener:(k,f)=>events[k]=f,
    THREE:{WebGLRenderer:class{setPixelRatio(){}setSize(){}clear(){}setClearColor(){}}},
    SushiAudio:()=>({mode:noop,fx:noop,tick:noop,mute:noop,unlock:noop}),
    makeView:()=>({reset:r=>{current=r;},draw:noop,spray:noop,preview:noop})
  };
  env.window=env;const ctx=vm.createContext(env);
  const run=file=>vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/'+file+'.js'),'utf8'),ctx,{filename:file+'.js'});
  for(const name of ['route','race','interface'])run(name);
  const tick=(n=1)=>{for(let i=0;i<n;i++){frames++;for(const cb of timers.splice(0))cb(1000*frames/30);}};
  return {
    ready:run('main'),find,events,tick,store,location,document:env.document,race:()=>current,
    click(id){const el=find(id);assert.ok(el,'expected action '+id);labels.push(el.attrs['aria-label']);el.onclick({detail:1});tick(4);},
    press(code){events.keydown({code,preventDefault:noop,target:{tagName:'BODY'}});tick(2);events.keyup({code});}
  };
}
test('keyboard navigation, pause, order result, retry and return',async()=>{
  const h=harness(false);await h.ready;h.tick();h.click('help');h.click('back');
  h.tick(4);h.press('Digit3');h.press('Enter');h.tick(100);
  const r=h.race();assert.equal(r.id,2);assert.ok(r.time>0);
  h.press('ArrowUp');assert.ok(r.me.y>0);
  h.press('Escape');const t=r.time;h.tick(32);assert.equal(r.time,t);
  h.click('resume');h.tick(2800);assert.ok(r.result);assert.ok(h.find('restart'));
  h.click('restart');assert.notEqual(h.race(),r);assert.equal(h.race().time,0);
  h.click('pause');h.click('choose');assert.ok(h.find('race'));
});
test('portrait multi-touch, language switch, audio state, focus loss',async()=>{
  const h=harness(true);await h.ready;h.tick();h.click('lang-zh-Hant');h.click('mute');
  assert.equal(h.store.get('sushi4.lang'),JSON.stringify('zh-Hant'));assert.equal(h.store.get('sushi4.muted'),'true');
  h.click('plate4');h.click('race');h.tick(94);
  const r=h.race();assert.equal(r.id,4);
  h.find('left').onpointerdown({pointerId:1,preventDefault:noop});
  h.find('boost').onpointerdown({pointerId:2,preventDefault:noop});
  h.tick(6);assert.ok(r.me.x<-.5);assert.ok(r.me.onBoost);
  h.events.pointercancel({pointerId:1});h.events.pointerup({pointerId:2});
  h.tick(2);assert.equal(r.me.onBoost,false);
  h.events.blur();h.tick(2);assert.ok(h.find('resume'));
  h.click('choose');h.click('plate0');h.click('race');h.tick(100);
  assert.equal(h.race().id,0);
});

test('Japanese selection, announcements, pause switching and saved preferences',async()=>{
  const h=harness(true,{saved:[['sushi4.zh','true'],['sushi4.best','8300']],language:'ja-JP'});
  await h.ready;h.tick();
  const status=()=>h.document.getElementById('status').textContent;
  assert.equal(h.document.documentElement.lang,'zh-Hant');
  h.click('plate2');h.click('lang-ja');
  assert.equal(h.document.documentElement.lang,'ja');
  assert.match(status(),/^いくら軍艦/);
  assert.equal(h.find('lang-ja').attrs['aria-pressed'],'true');
  assert.equal(h.find('lang-zh-Hant').attrs['aria-pressed'],'false');
  assert.equal(h.find('help').attrs['aria-label'],'遊び方');
  assert.match(h.document.getElementById('guide').textContent,/わさびブースト/);
  h.click('help');h.click('choose');h.click('race');h.tick(95);
  assert.equal(h.find('jump').attrs['aria-label'],'ジャンプ');
  const race=h.race();
  race.emit('gate',3);assert.match(status(),/寿司特急/);
  race.emit('hit',10,'soy');assert.match(status(),/しょうゆ/);
  h.click('pause');const time=race.time;
  h.click('lang-en');assert.equal(status(),'Paused');
  h.click('lang-ja');assert.equal(status(),'一時停止中');
  assert.equal(h.find('resume').attrs['aria-label'],'レースに戻る');
  assert.equal(race.time,time);
  h.click('resume');h.tick(2800);
  assert.equal(h.race(),race);assert.match(status(),/位、鮮度.*スコア/);
  assert.equal(h.find('restart').attrs['aria-label'],'もう一度走る');
  assert.equal(h.store.get('sushi4.best'),'8300');
  const reload=harness(false,{saved:h.store});await reload.ready;reload.tick();
  assert.equal(reload.document.documentElement.lang,'ja');
});
test('locale links, Japanese first visits and explicit legacy English preference',async()=>{
  const fresh=harness(false,{language:'ja-JP'});await fresh.ready;
  assert.equal(fresh.document.documentElement.lang,'ja');
  const saved=[['sushi4.zh','false']];
  const legacy=harness(false,{saved,language:'ja',search:'?lang=bogus'});await legacy.ready;
  assert.equal(legacy.document.documentElement.lang,'en');
  const link=harness(false,{saved,search:'?lang=ja&ref=test'});await link.ready;link.tick();
  assert.equal(link.document.documentElement.lang,'ja');
  assert.equal(link.store.has('sushi4.lang'),false);
  link.click('lang-en');
  assert.equal(link.location.search,'?lang=en&ref=test');
  assert.equal(link.store.get('sushi4.lang'),JSON.stringify('en'));
});
