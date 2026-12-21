const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const noop=()=>{};
// Exercise the controller against a fake frame clock. The canvas and renderer
// interfaces are stubs. Gameplay, event routing and layout are the real modules.
function harness(touch){
  const elements=new Map(),events={},timers=[],store=new Map(),labels=[];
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
  'hud world game background poster logo controls guide status boot'.split(' ').forEach(element);
  let current,frames=0;
  const find=id=>elements.get('act-'+id);
  const env={console,document:{getElementById:id=>elements.get(id),createElement:()=>element(),documentElement:{},
      fonts:{load:async()=>{}},addEventListener:(k,f)=>events[k]=f},
    localStorage:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)},matchMedia:q=>({matches:touch&&q.includes('coarse')}),
    navigator:{maxTouchPoints:touch?2:0},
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
    ready:run('main'),find,events,tick,store,race:()=>current,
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
  const h=harness(true);await h.ready;h.tick();h.click('lang');h.click('mute');
  assert.equal(h.store.get('sushi4.zh'),'true');assert.equal(h.store.get('sushi4.muted'),'true');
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
