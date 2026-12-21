// "The Last Two Seats" — an original D Dorian chase with a swung-sixteenth
// rhythm section, plucked strings and bamboo flute. The race and the menu
// share a motif, but the pit band speeds up from 99 to 146 BPM at the start.
(() => {
  'use strict';
  const tau = Math.PI*2, semi = n => 2**(n/12), unit = n => Math.max(0,Math.min(1,n));
  // Bass roots, shell voicings and hooks (start, pitch, duration).
  const verse = [
    [38,[53,60,64,69],[[0,74,2],[3,77,1],[6,81,3],[10,79,1],[12,77,1],[14,74,2]]],
    [31,[53,59,64,69],[[0,76,3],[5,74,2],[8,72,4],[14,69,2]]],
    [38,[53,60,64,67],[[0,74,3],[4,77,1],[6,81,4],[11,84,2],[14,81,1]]],
    [31,[53,59,62,69],[[0,79,5],[7,76,2],[10,74,3]]],
    [34,[57,60,62,65],[[0,77,3],[4,74,1],[6,72,2],[9,69,3],[14,72,2]]],
    [36,[55,60,62,69],[[0,76,2],[3,79,2],[6,81,2],[9,84,3],[13,79,2]]],
    [38,[53,60,64,69],[[0,81,4],[6,77,1],[8,74,4],[14,72,2]]],
    [33,[55,58,61,64],[[0,73,3],[3,76,2],[6,79,2],[8,76,1],[10,73,2],[14,69,1]]]
  ];
  const bridge = [
    [41,[52,57,60,67],[[2,69,3],[6,72,1],[8,76,4],[14,77,2]]],
    [31,[53,59,62,64],[[0,79,5],[6,76,1],[8,74,4],[13,71,2]]],
    [40,[55,58,62,65],[[0,70,4],[6,74,2],[10,77,1],[12,79,3]]],
    [33,[55,61,65,69],[[0,81,2],[3,77,1],[6,76,3],[10,73,3]]],
    [38,[53,60,64,69],[[2,69,3],[6,72,2],[10,74,1],[12,77,3]]],
    [31,[53,59,62,69],[[0,76,5],[7,74,2],[10,71,2],[14,69,1]]],
    [34,[57,60,62,65],[[0,70,2],[3,74,1],[6,77,3],[10,81,3]]],
    [33,[55,61,64,70],[[0,79,3],[3,76,1],[6,73,2],[9,69,5]]]
  ];
  const bassLines = [
    [[0,0,2.4],[3,12,.8],[6,0,1.6],[9,7,1],[11,12,2],[14,7,1]],
    [[0,0,3.5],[5,7,1.4],[7,12,.9],[10,0,2],[13,7,.9],[15,12,.8]],
    [[0,0,1.6],[3,12,1],[6,7,2.3],[10,0,3],[14,12,1.4]],
    [[0,0,3],[5,12,1.3],[7,0,1.7],[10,7,1.5],[14,0,1.6]]
  ];

  // Pre-render the instrument bank once. No files, fetches or decoding.
  function build(ctx) {
    const rate = 24000, bank = {};
    const {sin,exp,tanh,pow} = Math;
    let seed = 81307;
    function sample(id,duration,fn) {
      const b = bank[id] = ctx.createBuffer(1,Math.ceil(rate*duration),rate);
      const a = b.getChannelData(0);
      let lo=0,mid=0,prev=0;
      for (let i=0;i<a.length;i++) {
        const n = (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1;
        lo += .039*(n-lo);
        mid += .29*(n-mid);
        a[i] = fn(i/rate,n,lo,mid-lo,(n-prev)*.5)*Math.min(1,(a.length-i)/120);
        prev = n;
      }
    }
    // Quick pitch drops on a damped skin, supplemented by a large taiko.
    sample('kick',.48,(t,n)=>tanh(1.85*sin(tau*(52*t+2.38*(1-exp(-73*t))))*exp(-12*t))+
      .34*n*exp(-360*t));
    sample('taiko',.74,(t,n,l,m)=>{
      const p=tau*(94*t+1.15*(1-exp(-66*t)));
      return tanh(sin(p)+.43*sin(1.53*p)*exp(-4*t)+.24*sin(2.06*p)*exp(-9*t))*exp(-6*t)
        +(1.1*m+.29*n)*exp(-78*t);
    });
    sample('snare',.32,(t,n,l,m,h)=>.54*sin(tau*(207*t+.7*(1-exp(-143*t))))*exp(-28*t)+
      (1.48*m+.49*h)*(exp(-21*t)+(t>.012?.47*exp(-18*(t-.012)):0)));
    sample('clap',.3,(t,n,l,m,h)=>(m*1.83+.39*h)*(t<.024?exp(-171*(t%.008)):.51*exp(-17*(t-.024))));
    sample('hats',.42,(t,n,l,m,h)=>(.97*h+.3*m+.16*sin(34330*t)*sin(15580*t))*
      (.67*exp(-16*t)+.47*exp(-173*t)));
    sample('crash',1.72,(t,n,l,m,h)=>(h*.68+m*.72)*exp(-2.5*t)*(.9+.1*sin(81*t)));
    sample('wood',.21,(t,n,l,m,h)=>{
      const p=tau*825*t;
      return (.61*sin(p)+.28*sin(p*2.68)+.23*sin(p*3.57))*exp(-42*t)+(n+.45*m)*exp(-262*t);
    });
    sample('bass',1.6,(t,n,l,m)=>{
      const p=tau*(55*t+.048*(1-exp(-149*t)));
      return tanh(1.22*sin(p)+(.49*sin(2*p)+.24*sin(3*p)+.11*sin(5*p))*exp(-5.4*t)+
        (.16*sin(7*p)+.12*m)*exp(-56*t))*exp(-1.95*t);
    });
    sample('keys',2.6,t=>{
      const p=tau*261.626*t;
      return (.57*sin(p+1.27*exp(-9*t)*sin(2.002*p))+.41*sin(.996*p)+
        .1*sin(3*p)*exp(-6*t))*exp(-2.24*t);
    });
    // Inharmonic strings. The shamisen has a steeper attack and sawari buzz.
    for (const koto of [true,false]) sample(koto?'koto':'shami',1.92,(t,n,l,m,h)=>{
      const p=tau*(440*t+(koto?.048:.148)*(1-exp(-79*t)))+.051*sin(t*32);
      const body=.47*sin(p)+.19*sin(.998*p)+.28*sin(2.002*p)*exp(-1.82*t);
      const edge=(.22*sin(3.007*p)+.14*sin(4.018*p)+.07*sin(6.034*p)+
        .05*sin(7.068*p)+.06*sin(8.112*p))*exp(-7*t);
      return (body+edge+(koto?0:.14*tanh(4*sin(1.007*p))*exp(-10*t)))*
        exp(-(koto?2.84:5.17)*t)+(.52*m+.13*h)*exp(-130*t);
    });
    sample('flute',1.9,(t,n,l,m)=>{
      const p=tau*(440*t-.43*(1-exp(-42*t)))+.082*sin(t*33)*(1-exp(-9*t));
      return ((.68*sin(p)+.2*sin(p*2)+.109*sin(p*3)+.089*sin(p*4)*exp(-12*t))*
        (1-exp(-88*t))*(.97+.03*sin(t*39))+(.23*m+.27*l)*(.35+exp(-16*t)))*exp(-.76*t);
    });
    sample('bell',2.18,t=>{
      const p=tau*523.251*t;
      return (.53*sin(p)+.22*sin(1.003*p)+.23*sin(2.013*p)*exp(-3*t)+.1*sin(4.23*p)*exp(-8*t))*exp(-3.1*t);
    });
    // Lacquer and ceramic, a wet splash with rising bubbles, and belt seams.
    sample('clink',.81,(t,n,l,m,h)=>{
      const p=tau*970*t;
      return ((.53*sin(p)+.18*sin(.993*p))+.28*sin(2.21*p)*exp(-6*t)+.19*sin(3.94*p)*exp(-12*t))*
        exp(-8.45*t)+(.84*m+.35*h)*exp(-127*t);
    });
    sample('slip',.51,(t,n,l,m,h)=>{
      const u=t%.046,p=tau*(414*u+5500*u*u);
      return (1.85*l+1.2*m+.2*h+.28*sin(p)*exp(-42*u))*exp(-5.8*t);
    });
    sample('scrape',.57,(t,n,l,m,h)=>(.82*m+.28*h+.12*sin(tau*(1078*t-167*t*t)+.68*sin(t*150)))*
      (.72+.28*sin(t*93))*exp(-4*t));
    sample('belt',2,(t,n,l,m)=>.9*l+.081*sin(tau*64*t)+(.68*m+.22*sin(tau*134*t))*exp(-83*(t%.125)));
    sample('breeze',2.1,(t,n,l,m)=>(1.31*l+.28*m)*(.86+.08*sin(t*18)+.06*sin(t*26)));
    sample('slide',1.25,(t,n,l,m,h)=>(.88*m+.09*h)*(.74+.19*sin(80*t)+.07*sin(133*t)));
    sample('sweep',.81,(t,n,l,m,h)=>(l*2.3+m*.64+h*.11)*pow(sin(Math.PI*t/.81),2));
    return bank;
  }

  window.SushiAudio = function SushiAudio() {
    let ctx, bank, master, effects, score, timer, drive;
    let state='menu', silent=false, progress=0, lean=0, next=0, cursor=0, lastDrive=-1;
    const played=Object.create(null);
    function gain(volume,out) {
      const node=ctx.createGain();
      node.gain.value=volume;
      node.connect(out);
      return node;
    }
    function pan(node,value,out) {
      if (value && ctx.createStereoPanner) {
        const p=ctx.createStereoPanner();
        p.pan.value=value;
        node.connect(p);
        p.connect(out);
      } else node.connect(out);
    }
    function play(id,time,volume,pitch=1,len=0,side=0,out=score,end=0) {
      const a=ctx.createBufferSource(), ampNode=gain(0,out), amp=ampNode.gain;
      a.buffer=bank[id];
      a.playbackRate.setValueAtTime(pitch,time);
      if (end) a.playbackRate.exponentialRampToValueAtTime(end,time+len);
      pan(a,side,ampNode);
      amp.setValueAtTime(0,time);
      amp.linearRampToValueAtTime(volume,time+(id==='flute'?.019:id==='bass'?.004:.0013));
      if (len) {
        amp.setValueAtTime(volume,time+len);
        amp.exponentialRampToValueAtTime(.00001,time+len+(id==='bass'?.036:.099));
      }
      a.start(time);
      if (len) a.stop(time+len+.11);
    }
    function loop(id,side,lowpass) {
      const src=ctx.createBufferSource(), level=gain(0,master), filter=ctx.createBiquadFilter();
      src.buffer=bank[id]; src.loop=true;
      filter.frequency.value=lowpass;
      src.connect(filter);
      pan(filter,side,level);
      src.start();
      return (v,p)=>{
        level.gain.setTargetAtTime(v,ctx.currentTime,.059);
        src.playbackRate.setTargetAtTime(p,ctx.currentTime,.048);
      };
    }
    function tick(speed,steer,boosting,progress01) {
      lean=Math.max(-1,Math.min(1,steer||0));
      progress=unit(progress01||0);
      if (!drive || silent || state!=='race' || ctx.currentTime-lastDrive<.025) return;
      lastDrive=ctx.currentTime;
      const v=unit(speed/22), skid=v*Math.abs(lean);
      drive[0](.058+.218*v,.53+1.43*v);
      drive[1](.21*v*v+(boosting?.29:0),.44+v*.98);
      drive[2](.048*v+skid*(.175-.096*lean),.66+v*1.59+.15*skid);
      drive[3](.044*v+skid*(.175+.096*lean),.53+v*1.67+.19*skid);
    }
    function sequence(t,k,step) {
      const menu=state==='menu', bar=(k>>4)%8, s=k%16, phrase=(k>>7)%4;
      const middle=!menu && phrase===2, sprint=progress>=.795 && !menu;
      const [root,chord,line]=(middle?bridge:verse)[bar];
      function voicing(level,len) {
        chord.forEach((n,i)=>play('keys',t+i*.006,level,semi(n-60),len,(i-1.5)*.29));
      }
      if (menu) {
        if (s===0 || s===10) {
          voicing(s?.058:.087,s?.59:1.47);
          play('bass',t,.153,semi(root-33+(s?12:0)),s?.25:.83);
        }
        if (s===0 || s===7) play('kick',t,.173,.88);
        if (s===4 || s===12) play('wood',t,.116,s===4?.69:.85,0,.36);
        if (s%4===2) play('hats',t,.069,1.3,.061,-.38);
        if (s%4===0 && bar%2) play('bell',t,.058,semi(chord[s/4]-60),0,.37);
        if (bar%2===0 || bar===7) for (const [when,n] of line) {
          if (s===when) play('koto',t,.149,semi(n-69),0,-.2);
        }
        return;
      }
      const fill=bar===7 && s>=10;
      if (!s && bar%4===0) {
        play('crash',t,.155,1,0,.4);
        play('taiko',t,.211,.83);
      }
      if (!fill && (sprint ? s%4===0 : (bar%2 ? [0,3,7,10] : [0,6,8,11]).includes(s)))
        play('kick',t,s===0?.43:.38);
      if (s===4 || s===12) {
        play('snare',t,.31,1.01);
        play('clap',t+.013,.17,.94,0,-.23);
      } else if (s===15 || (s===9 && bar%2)) play('snare',t,.068,1.13,.045,.24);
      if (fill) play('taiko',t,s%2?.15:.22,1.65-.19*(s-10),.197,(s-12)*.18);
      if (s%2===0 || s%4===3) {
        const open=s%4===2;
        play('hats',t,open?.141:s%2?.062:.082,open?.87:1.26,open?.128:.024,s%2?-.36:.33);
      }
      if (s===3 || s===14 || (s===10 && bar%2))
        play('wood',t,.137,s===3?.769:1.12,0,s===3?-.37:.37);
      for (const [when,n,len] of bassLines[bar%4]) if (s===when && !fill) {
        const offset=middle && bar===2 && n===7?6:n;
        play('bass',t,.323,semi(root+offset-33),step*len-.011);
      }
      if ((bar%2?[2,7,10,14]:[2,5,10]).includes(s) && !fill) voicing(.091,s===10?.225:.078);
      if ((phrase===1 || middle || sprint) && s%2===0 && !fill) {
        const n=chord[[0,2,1,3,2,1,0,2][s/2]]+(sprint?12:0);
        play('shami',t,sprint?.087:.094,semi(n-69),.096,s%4?.46:-.46);
      }
      if (sprint && s%4===2) play('crash',t,.057,1.49,.149,-.49);
      for (const [when,n,len] of line) if (when===s) {
        const flute=middle || (phrase===1 && bar%2) || sprint;
        const voice=flute?'flute':bar%2?'koto':'shami';
        play(voice,t,flute?.143:.191,semi(n-69),len*step,-.106);
        play(voice,t+step*3,flute?.033:.048,semi(n-69),len*step,.61);
        if (sprint || (flute && len>=3)) play('koto',t+.009,.101,semi(n-81),.32,.16);
      }
    }
    function schedule() {
      const now=ctx.currentTime, step=15/(state==='menu'?99:146);
      if (next<now) next=now+.009;
      while (next<now+.202) {
        sequence(next+(cursor%2?step*.087:0),cursor,step);
        cursor=(cursor+1)%512;
        next+=step;
      }
    }
    function arrange(keep=false) {
      clearInterval(timer);
      if (!keep && (state==='menu'||state==='race')) cursor=0;
      if (!ctx) return;
      const t=ctx.currentTime;
      if (score) score.gain.setTargetAtTime(0,t,.038);
      drive.forEach(f=>f(0,1));
      if (silent) return;
      if (state==='menu'||state==='race') {
        score=gain(state==='menu'?.76:.8,master);
        next=t+.027;
        schedule();
        timer=setInterval(schedule,55);
      } else if (!keep && (state==='win'||state==='lose')) {
        const win=state==='win';
        const notes=win?[74,77,81,84,86]:[74,72,69,65,62];
        notes.forEach((n,i)=>play(win?'bell':'koto',t+.11+i*(win?.109:.207),.239,semi(n-(win?72:69)),0,(i-2)*.124,effects));
        verse[win?0:4][1].forEach((n,i)=>play('keys',t+.544+i*.031,.157,semi(n-60),0,0,effects));
        play('taiko',t+.554,.213,.81,0,0,effects);
      }
    }
    function mode(name) {
      if (state===name) return;
      const resume=state==='pause' && name==='race';
      state=name;
      if (name==='countdown') progress=0;
      arrange(resume);
    }
    function mute(value) {
      if (silent===!!value) return;
      silent=!!value;
      if (master) {
        master.gain.setTargetAtTime(silent?0:.88,ctx.currentTime,.015);
        arrange(true);
      }
    }
    function unlock() {
      if (ctx) {
        if (ctx.state!=='running') ctx.resume().catch(()=>{});
        return;
      }
      const AC=window.AudioContext||window.webkitAudioContext;
      if (!AC) return;
      try {ctx=new AC({latencyHint:'interactive'});} catch (_) {return;}
      ctx.resume().catch(()=>{});
      const comp=ctx.createDynamicsCompressor(), hp=ctx.createBiquadFilter();
      comp.threshold.value=-12; comp.knee.value=10; comp.ratio.value=4;
      comp.attack.value=.003; comp.release.value=.13;
      comp.connect(ctx.destination);
      hp.type='highpass'; hp.frequency.value=29;
      hp.connect(comp);
      master=gain(silent?0:.88,hp);
      effects=gain(.94,master);
      bank=build(ctx);
      drive=[loop('belt',0,1350),loop('breeze',0,3650),loop('slide',-.56,3790),loop('slide',.56,4220)];
      arrange();
    }
    function fx(name,value,kind) {
      if (!ctx || silent) return;
      const t=ctx.currentTime+.004;
      if (t-(played[name]??-1)<(name==='hit'?.12:name==='boost'?.29:.036)) return;
      played[name]=t;
      const one=(id,vol,pitch=1,len=0,side=0,delay=0,end=0)=>
        play(id,t+delay,vol,pitch,len,side,effects,end);
      const notes=(ns,gap,v)=>ns.forEach((n,i)=>one('bell',v,semi(n-72),0,(i-1)*.155,i*gap));
      switch (name) {
        case 'select':
          one('wood',.28,1.11);
          one('koto',.19,semi(5),.083,0,.009);
          break;
        case 'accept':
          one('wood',.36,.84);
          notes([81,86],.093,.247);
          break;
        case 'beep':
          one('wood',.41,.85);
          one('taiko',.29,.82);
          one('bell',.34,semi(2),.147);
          break;
        case 'go':
          notes([81,86],.084,.32);
          one('crash',.22,.91);
          one('taiko',.31,.73);
          break;
        case 'hit': {
          const side=lean*.49, pitch=.93+Math.random()*.16;
          if (kind==='soy') {
            one('slip',.76,pitch,0,side);
            one('scrape',.39,1.32,.39,side,.016,.36);
            one('taiko',.31,.78,.2);
          } else if (kind==='chop') {
            one('wood',.66,.75*pitch,0,side);
            one('wood',.52,1.21*pitch,0,side,.044);
            one('taiko',.59,.81,0,side);
            one('clap',.44,.63,.16,side,.011);
          } else if (kind==='rail') {
            one('clink',.29,.82*pitch,.16,side);
            one('scrape',.78,pitch,.41,side,.012,.65);
            one('kick',.33,.72);
          } else if (kind==='cup') {
            one('clink',.41,1.25*pitch,0,side);
            one('slip',.57,pitch*.83,0,side,.019);
            one('clink',.26,.85*pitch,0,side,.105);
            one('kick',.43,.84);
          } else {
            one('clink',.36,.81*pitch,.26,side);
            one('clink',.21,.97*pitch,.16,-side,.022);
            one('taiko',.33,.77,.19,side);
          }
          break;
        }
        case 'pad':
        case 'boost':
          one('sweep',.72,.68,.71,-.36,0,1.88);
          one('sweep',.54,.97,.55,.39,.059,2.46);
          one('flute',.156,.23,.429,0,0,1.33);
          if (name==='pad') notes([74,81],.074,.222);
          break;
        case 'repair': notes([74,77,81,86],.067,.234); break;
        case 'jump':
          one('sweep',.63,1.23,.37,0,0,2.37);
          one('koto',.29,.52,.17,0,0,1.62);
          if (value) one('taiko',.28,1.22);
          break;
        case 'land':
          one('kick',.39,1.07);
          one('clink',.243,.69,.141);
          one('wood',.205,.69,.074,0,.061);
          break;
        case 'pass': one('sweep',.51,2.14,.53,.68,0,.52); break;
        case 'gate':
          notes([81,74],.144,.192);
          one('wood',.34,.91,.06);
          one('sweep',.31,1.87);
          break;
        case 'alert':
          one('flute',.23,1.12,.116);
          one('flute',.209,.94,.11,0,.176);
          break;
        case 'finish':
          one('crash',.29,.92);
          one('kick',.48);
          one('wood',.48,.84);
          break;
      }
    }
    return {unlock,mute,mode,tick,fx};
  };
})();
