// Simulation uses belt-relative coordinates. One tick is 1/120 second.
(function (root) {
  'use strict';
  const limit=90, finish=1080, radius=1.25, edge=5.65-radius;
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const zones=[0,180,360,540,720,900,finish];
  const specs=[
    // Speed, lateral speed, damage multiplier, radius, tank seconds, instability.
    [14.60, 9.90,.88, radius,2.95,1.00], // Salmon
    [14.24,11.50,.91, radius,2.58, .70], // Tamago
    [14.28, 9.60,1.03,radius,4.05,1.15], // Ikura
    [14.05, 8.90,.61, radius,3.02, .82], // Tempura
    [15.10,10.25,1.12,radius,2.74,1.12]  // Tuna
  ];
  const widths={cup:.82,soy:1.38,chop:1.05,pad:1.32,ramp:1.36,med:.64};
  const hazards=[
    // First service. Introduce each obstacle on its own before combining them.
    [27,0,'pad'],[51,-3,'cup'],[71,2.7,'soy'],[88,-2,'med'],[110,0,'chop'],
    [132,3,'pad'],[156,-2.7,'ramp'],[166,-2.8,'cup'],[166,.1,'cup'],
    // A clean line down the outside, or cut through the middle for a boost.
    [189,2.8,'soy'],[208,-1,'pad'],[228,-3.5,'cup'],[228,2.9,'cup'],
    [250,-2.4,'chop'],[270,2.6,'med'],[294,2.7,'chop'],[315,.3,'ramp'],
    [325,-1.4,'soy'],[325,1.7,'cup'],[345,-2.8,'pad'],
    // Pinchers. Cross early or brake and slip through after the tips rise.
    [367,-2.4,'chop'],[387,1.7,'cup'],[407,3.2,'pad'],[430,.6,'chop'],
    [447,-3,'med'],[468,-1.9,'soy'],[486,1.7,'chop'],[506,2.7,'ramp'],
    [516,.25,'cup'],[516,3.6,'cup'],[534,-1.6,'pad'],
    // Chain the green strips through staggered tea cups.
    [555,-3.1,'cup'],[555,3.4,'cup'],[570,0,'pad'],[590,3,'soy'],
    [607,-2.3,'pad'],[627,.15,'cup'],[647,-3.2,'chop'],[667,2.9,'pad'],
    [688,2,'cup'],[688,-.9,'cup'],[706,-3.1,'med'],
    // Double jump and alternating grabs.
    [726,-.5,'ramp'],[736,-1.9,'cup'],[736,1.3,'cup'],[756,3.3,'soy'],
    [777,2.4,'ramp'],[787,1.6,'soy'],[787,4,'cup'],[807,-2.7,'med'],
    [829,-1.8,'chop'],[850,2.4,'chop'],[868,.1,'pad'],[888,-2.7,'cup'],
    // Final service. One last chance to restore freshness and slingshot past.
    [906,2,'soy'],[924,-2.9,'pad'],[945,-.3,'chop'],[963,2.8,'cup'],
    [981,1.3,'med'],[1001,-3,'soy'],[1001,3.7,'cup'],[1019,0,'ramp'],
    [1029,-1.6,'cup'],[1029,1.4,'cup'],[1051,.5,'pad']
  ].map(([s,x,type])=>({s,x,type,w:widths[type]}));

  // Trigger on approach so the motion the player sees always gives fair warning.
  // The physics and visual model use exactly the same tip height.
  function obstacle(o,t) {
    if(o.type!=='chop')return o;
    const age=t-(o.trigger??Infinity);
    const lower=clamp((age-.88)/.23,0,1)-clamp((age-2.1)/.32,0,1);
    const close=clamp((age-1.01)/.27,0,1)-clamp((age-2.05)/.39,0,1);
    const y=.055+(3.86+.12*Math.sin(t*4+o.s))*(1-lower*lower*(3-2*lower));
    const active=y<1.4;
    return {x:o.x,w:o.w,y,gap:1.04-.74*close,warn:age>=0&&age<1.1,active};
  }

  class Race {
    constructor(id=0,emit=()=>{},route=null) {
      this.id=id;this.emit=emit;this.route=route;
      this.time=0;this.place=5;this.zone=0;this.finished=false;this.result=null;
      this.objects=hazards.map(o=>({...o,used:0}));
      this.racers=[];this.boosts=this.jumps=this.hits=0;
      this.lastPass=0;
      for(let i=0;i<8;i++){
        const type=i===0?id:i<=id?i-1:i;
        const [base,steer,damage,radius,tank,instability]=specs[[0,1,2,3,4,1,4,3][type]];
        this.racers.push({
          i,type,base,steer,damage,radius,tank,instability,
          s:[0,4.6,7.7,10.8,14.4,-3.9,-6.6,-9.5][i],
          x:[0,-2.7,2.5,-.1,-3.4,3.1,-2.95,.15][i],
          speed:0,dx:0,y:0,dy:0,integrity:100,balance:100,wobble:0,angular:0,
          fuel:1,surge:0,stun:0,immune:0,slip:0,hop:0,bump:0,tired:0,draft:false,
          onBoost:false,done:0,lean:0,tilt:0,roll:0,flip:0,avoid:0,away:0
        });
      }
      this.me=this.racers[0];
    }
    launch(r,v,ramp=false) {
      if(r.y>0||r.dy>0||r.hop>0&&!ramp)return;
      r.dy=v;r.hop=ramp?1.04:.96;
      if(ramp){r.surge=1.65;r.flip=1;}
      if(!r.i){this.jumps++;this.emit('jump',ramp);}
    }
    hit(r,amount,kick,kind) {
      if(r.immune>0)return;
      const loss=Math.min(r.integrity,Math.round(r.damage*amount));
      r.integrity-=loss;r.immune=.86;r.stun=kind==='soy'?.08:.24;
      r.bump=.42;r.surge=0;r.slip=kind==='soy'?.66:0;
      r.speed*=kind==='cup'||kind==='chop'?.63:.8;r.dx=kick;
      r.angular+=kick*.71;r.balance=Math.max(0,r.balance-amount*r.instability*2.9);
      if(!r.i){this.hits++;this.emit('hit',loss,kind);}
    }
    cpu(r,h) {
      const i=r.i,t=this.time,gap=this.me.s-r.s;
      let target=Math.sin(t*.7+i*17)*1.55+Math.cos(t*.37+i*7)*1.96;
      const skill=[0,1,.98,.97,.935,.925,.965,.945][i];
      let jump=false;
      for(let k=0;k<this.objects.length;k++){
        const o=this.objects[k],d=o.s-r.s;
        if(d<-1.15||o.type==='med'||o.used&(1<<i))continue;
        if(d>15.2-(1-skill)*34)break;
        if(o.type==='pad'||o.type==='ramp'){
          if(Math.abs(o.x-r.x)<2.75)target=o.x;
          break;
        }
        // Distinct commitment errors keep the pack from tracing a single ideal line.
        if(Math.cos(i*23+o.s*1.14)>.86-(1-skill)*2.8)break;
        const other=this.objects[k+1];
        const preferred=target;
        let distance=Infinity;
        for(let x=-4;x<=4;x+=1){
          if(Math.abs(x-o.x)<o.w+1.18)continue;
          if(other&&other.s===o.s&&Math.abs(x-other.x)<other.w+1.18)continue;
          const cost=Math.abs(x-r.x)+.12*Math.abs(x-preferred);
          if(cost<distance){distance=cost;target=x;}
        }
        if(d<6.4&&d>3.3&&o.type!=='chop'&&Math.abs(o.x-r.x)<o.w+1&&(i+o.s)%3===1)jump=true;
        break;
      }
      if(jump)this.launch(r,8.7);
      r.avoid=Math.max(0,r.avoid-h);
      if(!r.avoid){
        for(const b of this.racers){
          if(b.done||b.s<=r.s||b.s-r.s>4.1||Math.abs(b.x-r.x)>2.1)continue;
          r.avoid=.43;
          r.away=Math.abs(b.x)>1.9?-Math.sign(b.x):r.x>b.x?1:-1;
          break;
        }
      }
      if(r.avoid)target=clamp(r.x+r.away*1.96,-4,4);
      // Three front runners spend their reserve before the final sprint.
      // Bounded catch-up affects rival pacing only. No warping of positions.
      const reserve=i<4?(5.95-.72*i)*clamp((1035-r.s)*.0085,0,1):0;
      const catchUp=clamp((gap-2)*.32+reserve,-2.65,6.5);
      const pace=14.4*skill+catchUp+1.42*Math.sin(t*.72+i*3.1);
      return {axis:clamp((target-r.x)*1.14,-.9,.9),pace};
    }
    contacts(r) {
      for(const o of this.objects){
        const d=o.s-r.s;
        if(d>1.82)break;
        if(d<-1.82||o.used&(1<<r.i))continue;
        const dx=r.x-o.x, side=dx>=0?1:-1;
        switch(o.type){
          case 'chop':
            if(Math.abs(d)>.95||Math.abs(dx)>o.w+.94||!obstacle(o,this.time).active)continue;
            this.hit(r,11,side*5.7,'chop');break;
          case 'cup':
            if(r.y>1.33||dx*dx+d*d>1.79*1.79)continue;
            this.hit(r,8,side*5.1,'cup');break;
          case 'soy':
            if(r.y>.23||dx*dx+d*d>1.81*1.81)continue;
            this.hit(r,4,side*6.6,'soy');break;
          case 'pad':
            if(r.y>.32||Math.abs(dx)>o.w+.65)continue;
            r.surge=1.62;r.fuel=Math.min(1,r.fuel+.35);
            if(!r.i)this.emit('pad');break;
          case 'ramp':
            if(d>.34||d<-.36||r.y>.12||Math.abs(dx)>o.w+.5)continue;
            this.launch(r,10.15,true);break;
          case 'med': {
            if(r.y>1.53||Math.abs(d)>1.16||Math.abs(dx)>o.w+1.07)continue;
            const restore=Math.min(100-r.integrity,15);
            r.integrity+=restore;r.balance=100;r.fuel=Math.min(1,r.fuel+.22);
            if(!r.i)this.emit('repair',restore);break;
          }
          default:continue;
        }
        o.used|=1<<r.i;
      }
    }
    move(r,h,input) {
      if(r.done){r.s+=h*14;return;}
      for(const k of ['stun','immune','slip','hop','bump','surge','tired'])r[k]=Math.max(0,r[k]-h);
      const ai=r.i?this.cpu(r,h):null;
      if(!ai){
        r.draft=!input.boost&&r.speed>9&&r.y<.4&&this.racers.some(b=>
          b.i&&!b.done&&b.s>r.s+1.65&&b.s<r.s+9.7&&Math.abs(b.x-r.x)<1.5
        );
        if(input.jump)this.launch(r,8.7);
      }
      const axis=ai?ai.axis:clamp(input.axis||0,-1,1),brake=!ai&&input.brake;
      const boost=!ai&&input.boost&&r.fuel>0&&!r.tired&&!r.stun&&!brake;
      if(boost){
        r.fuel=Math.max(0,r.fuel-h/r.tank);
        if(!r.onBoost){this.emit('boost');this.boosts++;}
        if(!r.fuel)r.tired=.86;
      }else if(ai||!input.boost)r.fuel=Math.min(1,r.fuel+h*(r.draft?.28:.103));
      r.onBoost=!!boost;
      let max=(ai?ai.pace:r.base)+(boost?6.35:0)+(r.surge>0?(ai?3.8:4.9):0);
      if(brake)max=5.9;
      if(r.stun)max=Math.min(max,8.5);
      r.speed+=clamp(max-r.speed,-h*(brake?22:9.8),h*(boost||r.surge?19:11));
      const center=this.route?.x(r.s)||0;
      const bend=this.route?(this.route.x(r.s+1)+this.route.x(r.s-1)-2*center):0;
      const force=clamp(bend*r.speed*r.speed*.12,-1.32,1.32);
      const grip=(.86+.0014*r.balance)*(r.slip?.56:1);
      const response=r.slip?2.8:r.bump>.23?4:r.y>0?7:13;
      const prev=r.dx;
      r.dx+=(axis*r.steer*grip-force-r.dx)*(1-Math.exp(-h*response));
      r.lean+=(r.dx/r.steer-r.lean)*(1-Math.exp(-h*9));
      // Damped spring: the rice and topping lag behind a sudden steering input.
      r.angular+=(r.dx-prev)*.155*r.instability;
      const lean=(.08*r.lean+.043*force)*r.instability;
      r.angular+=(96*(lean-r.wobble)-8.7*r.angular)*h;
      r.wobble=clamp(r.wobble+r.angular*h,-.34,.34);
      const stable=clamp(100-Math.abs(r.wobble)*135-(r.slip?22:0),0,100);
      r.balance+=clamp(stable-r.balance,-60*h,(brake?45:19)*h);
      r.x+=r.dx*h;
      if(Math.abs(r.x)>edge){
        const sign=Math.sign(r.x);
        r.x=sign*edge;
        if(Math.abs(r.dx)>3.7&&r.speed>5)this.hit(r,4,-sign*4.1,'rail');
        r.dx=-sign*2.15;
      }
      r.s+=r.speed*h*(1+clamp(r.x*bend,-.05,.05));
      if(r.y>0||r.dy>0){
        r.dy-=h*21;r.y+=h*r.dy;
        if(r.flip)r.roll=Math.min(2*Math.PI,r.roll+6.6*h);
        if(r.y<=0){
          r.y=r.dy=r.flip=r.roll=0;r.tilt=.15;
          r.angular+=(r.dx>=0?1:-1)*1.53*r.instability;
          r.balance=Math.max(0,r.balance-7*r.instability);
          if(!ai)this.emit('land');
        }
      }
      r.tilt*=Math.exp(-11*h);
      this.contacts(r);
      if(r.s>=finish)r.done=this.time-(r.s-finish)/Math.max(r.speed,1);
    }
    separate() {
      // Resolve circular rims in world space. Yield laterally to a boosted
      // plate; in a queue, slow the trailing plate instead of moving the leader.
      for(let pass=0;pass<4;pass++){
        let moved=false;
        for(let i=0;i<7;i++)for(let j=i+1;j<8;j++){
          const a=this.racers[i],b=this.racers[j],ds=a.s-b.s;
          if(a.done||b.done||Math.abs(ds)>2.5||Math.abs(a.y-b.y)>1.22)continue;
          const dx=a.x-b.x+(this.route?this.route.x(a.s)-this.route.x(b.s):0);
          const d2=ds*ds+dx*dx;
          if(d2>=6.25)continue;
          moved=true;
          const rear=ds>0?b:a,front=ds>0?a:b;
          const attack=rear===this.me&&(rear.onBoost||rear.surge>0);
          const sign=dx>=0?1:-1;
          const d=Math.sqrt(d2);
          const nx=d>1e-5?dx/d:sign,nz=d>1e-5?Math.abs(ds/d):0;
          const depth=2.501-d;
          const weight=i===0?.24:.5;
          const shift=nx*depth;
          // If a rim is pinned to a rail the free plate absorbs the rest.
          const da=clamp(shift*weight,-edge-a.x,edge-a.x);
          const db=clamp(da-shift,-edge-b.x,edge-b.x);
          a.x=clamp(a.x+shift+db,-edge,edge);
          b.x+=db;
          rear.s-=nz*depth;
          if(pass||nz<.48)continue;
          if(attack){
            if(!front.bump){
              front.bump=.42;
              front.dx=Math.abs(front.x)>2?-Math.sign(front.x)*8:-sign*8;
              front.angular+=front.dx*.43;
              front.speed*=.84;
            }
          }else{
            if(!rear.i&&rear.speed-front.speed>5.4)this.hit(rear,3,sign*3.4,'plate');
            rear.speed=Math.min(rear.speed,front.speed+.3);
          }
        }
        if(!moved)break;
      }
    }
    step(h,input={}) {
      if(this.finished)return;
      this.time+=h;
      const p=this.me;
      for(const o of this.objects){
        const distance=o.s-p.s;
        if(distance>41)break;
        if(o.type==='chop'&&o.trigger===undefined&&distance<=Math.max(22,p.speed*1.47))o.trigger=this.time;
      }
      for(const r of this.racers)this.move(r,h,input);
      this.separate();
      const before=this.place;
      this.place=1;
      for(const r of this.racers){
        if(r.i&&(p.done?r.done&&r.done<p.done:r.s>p.s))this.place++;
      }
      if(this.place<before&&this.time-this.lastPass>.48){this.lastPass=this.time;this.emit('pass');}
      if(this.zone<zones.length-2&&p.s>=zones[this.zone+1]){this.zone++;this.emit('gate',this.zone);}
      if(this.time>=limit-10&&this.time-h<limit-10)this.emit('alert');
      if(!p.integrity||p.done||this.time>=limit){
        this.finished=true;
        const outcome=!p.integrity?'spoiled':p.done&&p.done<=limit?'served':'late';
        const score=outcome==='served'?Math.round((9-this.place)*500+p.integrity*36+(limit-p.done)*80):0;
        this.result={outcome,score,place:this.place,time:p.done||this.time,integrity:p.integrity};
        this.emit('finish',this.result);
      }
    }
  }
  const api={Race,course:{limit,finish,zones,hazards,obstacle,specs}};
  root.SushiRace=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
