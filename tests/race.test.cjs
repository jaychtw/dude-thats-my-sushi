'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
require('../src/route.js');
const {Race,course}=require('../src/race.js');
const h=1/120;

function advance(r,seconds,keys={}){
  for(let i=0;i<Math.round(seconds/h)&&!r.finished;i++)r.step(h,keys);
}
function solo(id=0,events=[]){
  const r=new Race(id,(...e)=>events.push(e));
  for(const rival of r.racers.slice(1)){rival.s=1100;rival.done=1;}
  r.objects=[];r.me.speed=r.me.base;
  return r;
}

// A digital driver updates its held keys eight times a second. No stat or
// position overrides are used in the five end-to-end runs.
function drive(r){
  const p=r.me;
  let target=p.x;
  for(const o of r.objects){
    const d=o.s-p.s;
    if(d<-.5||o.used&1||o.type==='med'&&p.integrity>91)continue;
    if(d>19)break;
    if(['pad','ramp','med'].includes(o.type)){target=o.x;break;}
    if(d<17&&Math.abs(o.x-p.x)<2.2){target=o.x>0?-2.8:2.8;break;}
  }
  const delta=target-p.x-p.dx*.06;
  return {
    axis:Math.abs(delta)>.55?Math.sign(delta):0,
    boost:r.time%4.3<1.34,
    jump:r.objects.some(o=>Math.abs(o.s-p.s-6)<1.45&&['cup','soy'].includes(o.type)&&Math.abs(p.x-o.x)<2.2)
  };
}

for(const [id,label] of ['Salmon','Tamago','Ikura','Tempura','Tuna'].entries()){
  test(label+' can win an eight-plate race using only directional, jump and boost inputs',()=>{
    const events=[],r=new Race(id,(...e)=>events.push(e),SushiRoute);
    assert.equal(r.me.type,id);assert.equal(r.place,5);
    assert.equal(new Set(r.racers.map(a=>a.type)).size,8);
    let keys,lead=0;
    for(let i=0;i<=(course.limit+1)/h&&!r.finished;i++){
      if(i%15===0)keys=drive(r);
      r.step(h,keys);keys.jump=false;
      if(i%12===0){
        lead=Math.max(lead,r.me.s-Math.max(...r.racers.slice(1).map(a=>a.s)));
        for(const a of r.racers){
          assert.ok(Math.abs(a.x)<=4.4001&&a.y>=0);
          assert.ok(a.balance>=0&&a.balance<=100);
          for(const b of r.racers){
            if(b.i<=a.i||a.done||b.done||Math.abs(a.y-b.y)>1.22)continue;
            const dx=a.x-b.x+SushiRoute.x(a.s)-SushiRoute.x(b.s);
            assert.ok(Math.hypot(dx,a.s-b.s)>2.39,'rims intersect');
          }
        }
      }
    }
    assert.ok(lead<25,'a winning run should keep a close pack');
    assert.equal(r.result.outcome,'served');assert.equal(r.result.place,1);
    assert.ok(r.result.integrity>70&&r.result.score>0);
    assert.ok(r.result.time>45&&r.result.time<course.limit);
    assert.deepEqual(events.filter(e=>e[0]==='gate').map(e=>e[1]),[1,2,3,4,5]);
    assert.equal(events.filter(e=>e[0]==='finish').length,1);
    assert.ok(r.jumps>=5&&r.boosts>=5);
    const frozen=JSON.stringify(r.result);r.step(h);assert.equal(JSON.stringify(r.result),frozen);
  });
}

test('the first pad is reachable without steering and the six sectors meet a straight finish',()=>{
  assert.equal(course.zones.length,7);assert.equal(course.zones.at(-1),course.finish);
  assert.ok(course.hazards.every((o,i,a)=>!i||o.s>=a[i-1].s));
  assert.equal(SushiRoute.x(course.finish),0);assert.equal(SushiRoute.yaw(course.finish)+0,0);
  const events=[],r=new Race(0,(...e)=>events.push(e),SushiRoute);
  advance(r,3);
  assert.ok(events.some(e=>e[0]==='pad'));
  assert.ok(r.me.surge>0);
});

test('chopsticks telegraph a grab, then retract, and can be waited out',()=>{
  const r=solo(),o={type:'chop',s:21,x:0,w:1.05,used:0};
  r.objects=[o];
  assert.ok(!course.obstacle(o,0).active);
  advance(r,.35);
  assert.ok(course.obstacle(o,r.time).warn);
  assert.ok(course.obstacle(o,1.6).active);
  assert.ok(!course.obstacle(o,2.6).active);
  advance(r,1.5);
  assert.equal(r.hits,1);
  const cautious=solo();
  cautious.objects=[{...o,trigger:undefined,used:0}];
  advance(cautious,4,{brake:true});
  assert.ok(cautious.me.s>21);assert.equal(cautious.hits,0);
});

test('jump clears a teacup, a ramp launches a spin, landing shakes the food and the plate settles',()=>{
  const events=[],r=solo(0,events);
  r.objects=[{type:'cup',s:6,x:0,w:.82,used:0},{type:'ramp',s:18,x:0,w:1.36,used:0}];
  r.step(h,{jump:true});advance(r,1.6);
  assert.equal(r.hits,0);assert.ok(r.me.flip&&r.me.roll>0);
  advance(r,.75);assert.equal(r.me.y,0);assert.equal(r.me.roll,0);
  assert.ok(r.me.balance<100);
  assert.deepEqual(events.filter(e=>e[0]==='jump').map(e=>e[1]),[false,true]);
  assert.equal(events.filter(e=>e[0]==='land').length,2);
  advance(r,2);
  assert.ok(r.me.balance>99&&Math.abs(r.me.wobble)<.01);
});

test('soy reduces grip, ginger restores freshness only once per plate',()=>{
  const events=[],r=solo(0,events);
  r.objects=[{type:'soy',s:1,x:0,w:1.38,used:0}];
  advance(r,.15);assert.ok(r.me.slip>0&&r.me.balance<93);
  assert.equal(events[0][2],'soy');assert.ok(r.me.integrity<100);
  advance(r,1);assert.equal(r.me.slip,0);
  const med={type:'med',s:r.me.s,x:r.me.x,w:.64,used:2};
  r.me.integrity=72;r.objects=[med];
  advance(r,.25);
  assert.equal(r.me.integrity,87);assert.equal(med.used,3);
  assert.equal(events.filter(e=>e[0]==='repair').length,1);
});

test('boost drains while held, recovers on release, and recharges faster in a draft',()=>{
  const r=solo();
  advance(r,3.5,{boost:true});assert.equal(r.me.fuel,0);
  advance(r,.5);assert.ok(r.me.fuel>0);
  const before=r.me.fuel,other=r.racers[1];
  other.done=0;other.x=r.me.x;other.s=r.me.s+5;
  r.step(h);
  assert.ok(r.me.draft);assert.ok(r.me.fuel-before>.22*h);
});

test('heavy plate resists impacts, cooldown prevents double hits, spoiled and late orders score zero',()=>{
  const tuna=solo(4),heavy=solo(3);
  for(const r of [tuna,heavy])r.hit(r.me,12,4,'cup');
  assert.ok(tuna.me.integrity<heavy.me.integrity);
  const fresh=tuna.me.integrity;
  tuna.hit(tuna.me,25,3,'rail');assert.equal(tuna.me.integrity,fresh);
  advance(tuna,1);tuna.hit(tuna.me,100,4,'chop');tuna.step(h);
  assert.equal(tuna.result.outcome,'spoiled');assert.equal(tuna.result.score,0);
  advance(heavy,course.limit+1,{brake:true});
  assert.equal(heavy.result.outcome,'late');assert.equal(heavy.result.score,0);
});
