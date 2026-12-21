// Kaiten kitchen. The lacquer, gilding, fish cuts and individual grains are
// generated locally. Buffers and glaze maps are shared by repeated orders.
(() => {
  'use strict';
  const T=THREE, {PI,sin,cos,abs,max,min,pow}=Math, TAU=2*PI;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x)), sp=(x,p)=>Math.sign(x)*pow(abs(x),p);
  const color=x=>new T.Color(x).convertSRGBToLinear();
  const cache=new Map(),styles=new Map();
  function material(key,options){
    if(!styles.has(key))styles.set(key,new T.MeshStandardMaterial({
      vertexColors:true,envMapIntensity:.72,roughness:.34,...options()
    }));
    return styles.get(key);
  }
  function painted(w,h,painter){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    painter(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;
  }
  function dice(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  // Collect parametric surfaces by material so a whole dish takes a few draws.
  class Batch {
    constructor(){this.pos=[];this.tint=[];this.uv=[];this.idx=[];this.joints=[];}
    patch(n,m,fn,stitch=true,poles=false){
      const base=this.pos.length/3;
      for(let j=0;j<=m;j++){
        if(stitch&&(!poles||(j>0&&j<m)))this.joints.push(base+j*(n+1),base+j*(n+1)+n);
        for(let i=0;i<=n;i++){
          const u=i/n,v=j/m,[x,y,z,c,a=u,b=v]=fn(u,v);
          this.pos.push(x,y,z); this.tint.push(c.r,c.g,c.b);this.uv.push(a,b);
          if(i&&j){
            const p=base+j*(n+1)+i;
            if(poles&&j===1)this.idx.push(p,p-1,base);
            else if(poles&&j===m)this.idx.push(p-n-2,p-n-1,p-i);
            else this.idx.push(p-n-2,p-n-1,p,p,p-1,p-n-2);
          }
        }
      }
    }
    egg(x,y,z,rx,ry,rz,c,n,m,angle=0,roll=0,ao=.17){
      const ca=cos(angle),sa=sin(angle),cr=cos(roll),sr=sin(roll);
      this.patch(n,m,(u,v)=>{
        const t=TAU*u,p=(v-.5)*PI;
        const a=rx*sin(t)*cos(p),b=ry*sin(p),d=rz*cos(t)*cos(p),e=a*cr-b*sr;
        return [x+ca*e+sa*d,y+sr*a+cr*b,z+ca*d-sa*e,c.clone().multiplyScalar(1-ao+ao*sin(p))];
      },true,true);
    }
    build(parent,mat){
      const g=new T.BufferGeometry();
      for(const [name,a,stride] of [['position',this.pos,3],['uv',this.uv,2],['color',this.tint,3]])
        g.setAttribute(name,new T.Float32BufferAttribute(a,stride));
      g.setIndex(this.idx);g.computeVertexNormals();
      const n=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3();
      for(let i=0;i<this.joints.length;i+=2){
        const j=this.joints[i],k=this.joints[i+1];
        a.fromBufferAttribute(n,j).add(b.fromBufferAttribute(n,k)).normalize();
        n.setXYZ(j,a.x,a.y,a.z);n.setXYZ(k,a.x,a.y,a.z);
      }
      const mesh=new T.Mesh(g,mat);parent.add(mesh);return mesh;
    }
  }
  const glazes=['#af0611','#ffbc17','#065839','#fff5df','#203e9a','#109fa2','#53151a','#713a8a'];
  function lacquer(id){
    const map=painted(512,512,c=>{
      const pale=id===1||id===3;
      c.fillStyle=glazes[id];c.fillRect(0,0,512,512);c.translate(256,256);
      c.strokeStyle=c.fillStyle=pale?'#ad5816':'#ffcf66';
      function ring(r,w){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();}
      ring(250,3.6);ring(244,1.3);ring(183,2.4);ring(177,.95);
      // Arabesques, ume blossoms, leaves, and fine gilt keylines.
      for(let j=0;j<10;j++){
        c.rotate(TAU/10);c.save();c.translate(0,-214);
        c.beginPath();
        for(let i=0;i<5;i++){
          c.rotate(TAU/5);c.moveTo(0,-4);c.bezierCurveTo(-18,-16,-5,-26,0,-20);
          c.bezierCurveTo(5,-26,18,-16,0,-4);
        }
        c.fill();c.beginPath();c.arc(0,0,2.5,0,TAU);c.fill();
        for(let side=0;side<2;side++){
          c.scale(-1,1);
          c.beginPath();c.moveTo(11,17);c.bezierCurveTo(44,17,58,-14,38,-14);
          c.bezierCurveTo(24,-14,24,4,39,0);c.strokeStyle=c.fillStyle;c.lineWidth=2.4;c.stroke();
          c.beginPath();c.arc(39,-1,3.2,0,TAU);c.fill();
          c.beginPath();c.moveTo(30,14);c.quadraticCurveTo(51,-4,65,9);
          c.quadraticCurveTo(51,8,30,14);c.moveTo(51,-3);c.quadraticCurveTo(50,-16,65,-14);
          c.quadraticCurveTo(56,-10,51,-3);c.fill();
        }
        c.restore();
      }
      c.scale(1,id===3||id===5?.88:.63);c.translate(2,9);
      const fall=c.createRadialGradient(0,0,30,0,0,200);
      for(const [t,a] of [[0,.99],[.48,.94],[.62,.66],[.79,.18],[1,0]])fall.addColorStop(t,'rgba(30,5,2,'+a+')');
      c.fillStyle=fall;c.fillRect(-212,-212,424,424);
    });
    return {map,roughness:.159,metalness:.205,envMapIntensity:.62};
  }
  function dish(id,root,hi){
    const p=[[.001,.045,.1],[.61,.04,.16],[.63,.003,.12],[.69,0,.16],[.718,.022,.29],[.727,.065,.52],
      [.91,.069,.59],[1.16,.114,.55],[1.225,.137,.73],[1.248,.171,.95],[1.25,.205,1],[1.24,.224,1],
      [1.214,.226,1],[1.1,.196,1],[.925,.14,.98],[.82,.116,.91],[.73,.105,.87],[.001,.105,.86]];
    const b=new Batch(),q=hi?p:p.filter((_,k)=>![1,4,6,8,9,13,15].includes(k));
    b.patch(hi?96:44,q.length-1,(u,v)=>{
      const [r,y,s]=q[Math.round(v*(q.length-1))],x=sin(u*TAU),z=cos(u*TAU);
      const k=v<.55?1.17:r;
      return [x*r,y,z*r,new T.Color(s,s,s),.5+x*k*.4,.5-z*k*.4];
    });
    b.build(root,material('plate'+id,()=>lacquer(id)));
  }
  function mound(parent,rng,hi){
    const b=new Batch();
    const edge=t=>[.604*sp(sin(t),.8),.337*sp(cos(t),.9)];
    b.patch(hi?36:20,10,(u,v)=>{
      const a=(v-.5)*PI,[x,z]=edge(u*TAU),f=sp(cos(a),.68);
      return [x*f,.203+.195*sp(sin(a),.61),z*f,color(0xe7d0b7).multiplyScalar(.30+.47*sin(v*PI))];
    });
    const rows=hi?6:4;
    for(let j=0;j<rows;j++){
      const dy=2*(j+.5)/rows-1,shrink=pow(1-pow(abs(dy),3.4),.31);
      const count=hi?38:24;
      for(let i=0;i<count;i++){
        const t=(i+(j%2)*.5+rng()*.27)*TAU/count,[x,z]=edge(t),k=shrink*(.978+rng()*.033);
        const y=.21+dy*.214+(rng()-.5)*.033;
        const c=color(0xffebdb).multiplyScalar((.81+rng()*.25)*(.58+.37*sin((y+.015)*6.9)));
        const r=(hi?.047:.07)*(.972+rng()*.22);
        b.egg(x*k,y,z*k,r*1.41,r*.966,r,c,hi?7:5,hi?5:3,t+(rng()-.5)*1.74,(rng()-.5)*1.88,.095);
      }
    }
    b.build(parent,material('rice',()=>({roughness:.31,envMapIntensity:.34})));
  }
  function grain(c,w,h,strength,seed){
    const rng=dice(seed),im=c.getImageData(0,0,w,h),px=im.data;
    for(let i=0;i<px.length;i+=4){
      let v=strength*(rng()-.5);
      px[i]+=v;px[i+1]+=v;px[i+2]+=v;
    }
    c.putImageData(im,0,0);
  }
  // Sinew marbling follows the changing grain of each hand cut.
  function flesh(id){
    const salmon=id===0,tuna=id===4,rng=dice(132+id);
    const map=painted(512,256,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,0,256);
      const tones=salmon?['#d9390f','#ff6223','#ff8132','#ff5d18','#ec4515']:tuna?['#831123','#d20b2e','#ec2e4b','#d41036','#a10020']:['#fff7e7','#ff9e62','#fff6da','#ff9956','#fff6e5'];
      tones.forEach((q,i)=>grad.addColorStop(i/4,q));c.fillStyle=grad;c.fillRect(0,0,w,h);
      const path=x=>{
        c.beginPath();c.moveTo(x+58,-2);
        c.bezierCurveTo(x+21,66,x-48,159,x-67,259);
      };
      for(let x=-120;x<640;x+=1+rng()*3){
        path(x);c.lineWidth=.4+rng()*1.8;
        c.strokeStyle=rng()<.6?'#fff6ec17':'#82141d13';c.stroke();
      }
      for(let x=-140;x<660;x+=59+rng()*20){
        for(const [width,tint] of [[21,'#ffe9d734'],[13,'#fff2df4a'],[8,'#ffe6d08c'],[2,'#fffefa82']]){
          path(x-rng()*2);c.lineWidth=width*(tuna?.48:1);c.globalAlpha=tuna?.28:1;
          c.strokeStyle=tint;c.stroke();
        }
        path(x+11);c.lineWidth=1.2;c.strokeStyle='#fff5dbad';c.stroke();
      }
      grain(c,w,h,14,38);
    });
    return {map,bumpMap:map,bumpScale:.0065,roughness:.225,envMapIntensity:.94};
  }
  function cut(parent,id,hi){
    const b=new Batch();
    b.patch(hi?40:24,hi?32:16,(u,v)=>{
      const a=(2*u-1)*PI/2,x=sin(a),q=TAU*v,z=sp(cos(q),.53),y=sp(sin(q),.63);
      const f=pow(max(.000001,1-pow(abs(x),13)),.29),w=f*(.99+.04*sin(4*x-1));
      const xx=.848*x+.04*z+.013*sin(z*5+x);
      const zz=.397*z*w+.015*sin(x*5);
      const yy=.534-.119*x*x-.125*pow(x,4)-.093*pow(z,2)*f+.117*y*f+
        .007*sin(x*11+z*2)+.002*cos(x*39+z*8);
      const s=(.825+.195*y+.065*cos(x*5+z))*(.82+.18*f);
      return [xx,yy,zz,new T.Color(s,s,s),.5+.427*x+.145*z,.5-.306*z-.16*z*(1-y)];
    },false);
    b.build(parent,material('fish'+id,()=>flesh(id)));
  }
  function nori(){
    const map=painted(256,256,(c,w,h)=>{
      const rng=dice(434);
      c.fillStyle='#11160f';c.fillRect(0,0,w,h);
      for(let i=0;i<4900;i++){
        c.save();c.translate(rng()*w,rng()*h);c.rotate((rng()-.5)*1.5);
        c.fillStyle=rng()<.38?'#46563048':'#00070665';
        c.fillRect(0,0,2+8*rng(),1+5*rng());c.restore();
      }
      grain(c,w,h,26,93);
    });
    return {map,roughness:.42,bumpMap:map,bumpScale:.017,envMapIntensity:.45};
  }
  function tamago(parent,hi){
    const b=new Batch();
    b.patch(hi?36:18,hi?32:16,(u,v)=>{
      const t=TAU*u,q=(v-.5)*PI,r=sp(cos(q),.246);
      const x=sp(sin(t),.22)*r,z=sp(cos(t),.32)*r,y=sp(sin(q),.29);
      const k=1-.08*x*x+.023*cos(4*x);
      const s=(.84+.14*y)*k;
      return [.805*x,.578+.184*y-.083*x*x+.009*z,.411*z*k,new T.Color(s,s,s),.5+.49*x,.48+.37*y-.083*z];
    });
    b.build(parent,material('tamagoyaki',()=>{
      const map=painted(512,256,(c,w,h)=>{
        const rng=dice(6);c.fillStyle='#ffcf36';c.fillRect(0,0,w,h);
        for(let i=0;i<1420;i++){
          const s=1+rng()*2;
          c.beginPath();c.ellipse(rng()*w,rng()*h,s*1.4,s,rng(),0,TAU);
          c.fillStyle=rng()<.41?'#fffdb844':'#a64e0c34';c.fill();
        }
        for(let i=0;i<15;i++){
          const y=i*16;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(120,y+8,390,y-8,512,y);
          c.lineWidth=1.5+rng()*3;c.strokeStyle=y<52?'#de891225':'#b7571250';c.stroke();
        }
        grain(c,w,h,18,81);
      });
      return {map,roughness:.35,bumpScale:.009,bumpMap:map};
    }));
    const strap=new Batch();
    strap.patch(hi?9:4,hi?60:32,(u,v)=>{
      const t=TAU*v,x=(u-.5)*.356,s=sin(t),z=sp(cos(t),.285);
      const w=.454-.068*max(0,-s)+.003*sin(37*u+TAU*7*v);
      const y=.393+.408*sp(s,.263)-.071*x*x+.002*sin(18*u+TAU*5*v);
      return [x+.025*z,max(.008,y),z*w,new T.Color(1,1,1)];
    },false);
    strap.build(parent,material('nori',nori));
  }
  function gunkan(parent,rng,hi){
    const belt=new Batch(),roe=new Batch();
    const profile=[[.005,.01],[.82,.006],[.966,.016],[.993,.074],[1,.18],[1,.36],[1,.58],[1,.625],
      [.963,.633],[.949,.567],[.01,.552]];
    belt.patch(hi?64:28,profile.length-1,(u,v)=>{
      const t=u*TAU,[r,y]=profile[Math.round(v*(profile.length-1))];
      const f=r*(1+.008*sin(19*t)+.004*sin(34*t+y*9)+.012*cos(3*t+y*21));
      return [.639*sp(sin(t),.83)*f,y*(1+.018*sin(6*t)+.005*sin(19*t)),.461*cos(t)*f,new T.Color(.76,.94,.84)];
    });
    belt.build(parent,material('nori',nori));
    const rings=hi?[19,15,10,5,1]:[14,10,5,1];
    rings.forEach((n,j)=>{
      const r=(rings.length-j-1)/(rings.length-1),w=hi?.54:.522;
      for(let i=0;i<n;i++){
        const t=(i+j*.4+.11*rng())*TAU/n;
        const rad=(hi?.099:.126)*(.86+rng()*.25);
        const x=w*r*sp(sin(t),.9),z=(w-.17)*r*cos(t),y=.625+.223*(1-r*r)+.05*rng();
        const tint=color([0xff6404,0xff8a08,0xff5000,0xfe7411,0xf33f04][Math.floor(5*rng())]);
        roe.egg(x,y,z,rad,rad*.98,rad,tint,hi?12:7,hi?8:5,0,0,.405);
      }
    });
    roe.build(parent,material('ikura',()=>({roughness:.151,envMapIntensity:1.12,emissive:new T.Color(.079,.008,.0001)})));
  }
  // Sliced uramaki with a crisp coat, or two smaller nori-wrapped hosomaki.
  function roll(parent,rng,hi,tempura){
    const inside=new Batch(),wrap=new Batch(),bits=new Batch(),parts=new T.Group();
    const centers=tempura?[0]:[-.377,.377];
    const r=tempura?.476:.367,h=tempura?.443:.333;
    for(const cx of centers){
      const cy=r+(tempura?.018:0),a=hi?34:19;
      const body=(mesh,profile,tint,boxy=.94,dx=0,dy=0)=>{
        mesh.patch(a,profile.length-1,(u,v)=>{
          const t=u*TAU,[k,z]=profile[Math.round(v*(profile.length-1))];
          const x=r*k*sp(cos(t),boxy),y=r*k*sp(sin(t),boxy);
          return [cx+dx+x,cy+dy+y,h*z,tint.clone().multiplyScalar((.92+.08*sin(t*16))*(.91+.21*y/r))];
        });
      };
      body(tempura?inside:wrap,[[.001,-.998],[.95,-.998],[1,-.95],[1,.97],[.97,1],[.94,1],[.92,.986]],
        color(tempura?0xd58935:0xf6ffe2));
      body(inside,[[.95,-.97],[.95,.95],[.928,.994],[.61,.995],[.56,.991],[.01,.989]],color(0xfff7e0));
      if(tempura)body(wrap,[[.687,.987],[.651,1.057],[.585,1.057],[.564,1.002]],color(0xfefdf6));
      for(const [x,y,k,tint] of [[.195,.086,.242,0x317915],[-.165,.234,.222,0xb9dd45],[-.19,-.168,.244,tempura?0xff6d2d:0x71af30],[.183,-.239,.215,tempura?0xffdc62:0xb5dd33]]){
        body(inside,[[k,.98],[k,1.013],[.91*k,1.044],[.01,1.044]],color(tint),.32,x*r,y*r);
      }
      const n=hi?30:19;
      for(let j=0;j<(hi?4:2);j++){
        for(let i=0;i<n;i++){
          const t=TAU*(i+rng()*.6)/n,k=(tempura?.685:.61)+j*(hi?.101:.22)+.042*rng();
          const rad=hi?.032:.054;
          inside.egg(cx+r*k*cos(t),cy+r*k*sin(t),h*1.002,rad*1.53,rad,rad*.55,
            color(0xfff6e5).multiplyScalar(.76+.31*rng()),hi?6:4,hi?4:3,0,t+1+rng()*.9,.09);
        }
      }
      if(tempura){
        const n=hi?34:19,rows=hi?10:6;
        for(let i=0;i<n;i++)for(let j=0;j<=rows;j++){
          const t=(i+rng()*.7)*TAU/n,z=(-.98+(2*j+rng()*.45)/rows)*h;
          const rad=(hi?.049:.081)*(.65+.72*rng()),q=r+.012*rng();
          const x=q*cos(t),yaw=-.975;
          bits.egg(x*cos(yaw)+z*sin(yaw),cy+q*sin(t),z*cos(yaw)-x*sin(yaw),rad*1.19,rad,rad*1.1,
            crunch(rng),hi?5:4,hi?4:3,t+yaw,rng()*TAU,.23);
        }
      }
    }
    wrap.build(parts,material('nori',nori));
    inside.build(parts,material('rice',()=>({roughness:.31,envMapIntensity:.34})));
    parts.rotation.y=-.975;parent.add(parts);
    if(tempura){
      const stick=(x,y,z)=>{
        const s=hi?16:9,n=hi?11:6;
        for(let i=0;i<=s;i++){
          const u=i/s,rr=.138*(.92+.19*sin(5*u)-.45*u);
          for(let j=0;j<n;j++){
            const t=TAU*(j+rng()*.6)/n;
            const rad=(.062-.017*u)*(hi?1:1.31)*(.79+.39*rng());
            bits.egg(x+u*1.02+rad*rng(),y+.104*u*u+rr*cos(t),z+rr*sin(t),
              rad*1.38,rad,rad,crunch(rng),hi?5:4,hi?4:3,t,rng()*TAU,.16);
          }
        }
      };
      stick(-.62,1.095,.056);
      fan(bits,.353,1.18,.056,.735);
      parent.scale.set(.88,.829,.88);
      bits.build(parent,material('crisp',()=>({roughness:.55,envMapIntensity:.47})));
    }
  }
  function crunch(rng){
    return color([0xffdb79,0xe58a16,0xf0b33f,0xffb53a,0xdb7a18,0xffcc5a][Math.floor(6*rng())]);
  }
  function fan(b,x,y,z,k){
    for(const side of [-1,1]){
      b.patch(14,12,(u,v)=>{
        const t=v*TAU,p=sin(u*PI),q=u*.50;
        const dy=.144+.144*(side+1);
        const tint=color(0xff7620).lerp(color(0xd1240b),u*.94);
        const stripe=.86+.18*sin(13*t+u)+.18*sin(t);
        return [x+k*(q-.09*side*u),y+k*(dy*u+.049*p*sin(t)),z+k*(-side*.14*u+(.025+.103*p)*cos(t)),
          tint.multiplyScalar(stripe)];
      },false);
    }
  }
  function shrimp(parent,hi){
    const b=new Batch();
    b.patch(hi?52:30,hi?28:16,(u,v)=>{
      const q=TAU*v,y=sp(sin(q),.58),z=sp(cos(q),.58),k=sin(PI*u);
      const w=.425*(1.34-.76*u)*pow(k,.315),t=6.28*u-.25*abs(z);
      const wave=sin(TAU*t),f=.96+.052*wave;
      const tint=color(0xffefce).lerp(color(0xf5350c),clamp(.49+.54*wave+.19*abs(z)));
      return [1.474*u-.761+.052*abs(z)*k,.408+.122*k+.11*y*f*pow(k,.26)-.11*z*z+.016*wave,w*z*f,
        tint.multiplyScalar(.8+.19*y)];
    },false);
    fan(b,.59,.388,0,.707);
    b.build(parent,material('prawn',()=>({roughness:.28})));
  }
  function eel(parent,rng,hi){
    const b=new Batch();
    b.patch(hi?60:36,hi?24:16,(u,v)=>{
      const x=2*u-1,t=TAU*v,y=sp(sin(t),.39),z=sp(cos(t),.42);
      const f=pow(1-pow(abs(x),11),.24),stripes=pow(max(0,cos(13*x*PI+z*.52)),3);
      const tint=color(0xc15414).lerp(color(0x4f1905),stripes*.8+abs(z)*.27);
      const dy=.016*sin(19*z)+.025*stripes;
      return [.823*x,.514-.174*x*x+.126*y*f+dy,.391*z*f*(.93+.09*cos(6*x)),tint.multiplyScalar(.72+.37*y)];
    },false);
    for(let i=0;i<(hi?50:14);i++){
      const x=(rng()-.5)*1.33,z=(rng()-.5)*.52;
      b.egg(x,.647-.211*x*x+.012*sin(45*z),z,.035,.017,.018,color(0xffebad),6,4,rng()*PI);
    }
    b.build(parent,material('eel',()=>({roughness:.23,envMapIntensity:1.01})));
  }
  function create(id,quality='high'){
    const hi=quality!=='low',key=id+'-'+hi;
    if(!cache.has(key)){
      const model=new T.Group(),food=new T.Group(),rng=dice(8800+id);
      model.rotation.y=.59;model.add(food);dish(id,model,hi);
      if([0,1,4,6,7].includes(id))mound(food,rng,hi);
      if([0,4].includes(id))cut(food,id,hi);
      if(id===3||id===5)roll(food,rng,hi,id===3);
      if(id===6)shrimp(food,hi);
      if(id===7)eel(food,rng,hi);
      if(id===1)tamago(food,hi);
      if(id===2)gunkan(food,rng,hi);
      cache.set(key,model);
    }
    const group=new T.Group(),model=cache.get(key),food=new T.Group();
    const base=model.children[1].clone();base.rotation.y=model.rotation.y;group.add(base);
    food.position.y=.105;food.add(model.children[0].clone());food.children[0].rotation.y=model.rotation.y;
    group.add(food);group.userData.food=food;return group;
  }
  window.SushiPlates={create};
})();
