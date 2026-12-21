// A string of six dining rooms. Each 18-unit interior bay is one draw call
// with its own baked pools of light. A second pass adds soft paper-lantern halos and contact shadows.
(function(){
 'use strict';
 const T=THREE,{PI,sin,cos,pow,sqrt,floor,min,max,abs}=Math,tau=2*PI;
 const rooms=[
  ['IZAKAYA','居酒屋',0xd83b21,0xffd88d,0x9b5731,0xf9a74c],
  ['TEA ROOM','茶室',0x43754d,0xffecd5,0xbb8553,0xeed798],
  ['HOT KITCHEN','厨房',0xae251d,0xffad62,0x723833,0xff9255],
  ['SUSHI EXPRESS','特急',0x1c4676,0xe2f7ff,0x835537,0xffdfa6],
  ['NIGHT TERRACE','夜景',0x54355d,0xff8590,0x653e44,0xff7a74],
  ['VIP BOOTH','特等席',0x8b1526,0xffd98a,0x9f522a,0xffb73d]
 ];
 function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
 function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 function textures(){
  const c=canvas(2048,1024),p=c.getContext('2d'),rnd=random(7);
  function tile(id,f){p.save();p.translate(256*(id%8),256*floor(id/8));p.beginPath();p.rect(0,0,256,256);p.clip();f();p.restore();}
  function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h);}
  function oval(x,y,w,h,c,a=0){p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,a,0,tau);p.fill();}
  function grad(a,r=0){const f=p.createLinearGradient(0,0,r?256:0,r?0:256);a.forEach((v,i)=>f.addColorStop(i/(a.length-1),v));return f;}
  function wash(...a){rect(0,0,256,256,grad(a));}
  function letters(s,y,size,c,w=236){
   p.font='bold '+size+'px "Hiragino Mincho ProN","Yu Mincho","Songti TC",serif';p.fillStyle=c;p.textAlign='center';p.fillText(s,128,y,w);
  }
  function halo(x,y,r,c){const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#fff0');rect(x-r,y-r,r*2,r*2,g);}
  function noise(n,h){for(let i=0;i<n;i++){const d=rnd();rect(rnd()*256,rnd()*256,1+rnd()*h,rnd()+.3,d<.3?'#0001':'#fff1');}}
  function wood(s){
    for(let j=-4;j<260;j++){
     const v=rnd(),a=rnd()*2,ph=rnd()*6;
     p.strokeStyle=v<.4?'#fff1':v<.6?'#5f260f16':'#3813070b';p.lineWidth=.35+rnd()*1.8;
     p.beginPath();
     for(let i=-2;i<271;i+=12)p.lineTo(i,j+a*sin(i*.018+ph)+4*sin((i+j)*.017)+1.5*cos(.04*i+.008*j));
     p.stroke();
    }
    if(s) for(let i=0;i<=256;i+=s){rect(0,i,256,2,'#260e0165');rect(0,i+2,256,1,'#fff4');}
    noise(700,55);
  }
  tile(0,()=>wash('#fff','#fff'));
  tile(1,()=>{wash('#bf9675','#fffced','#efccb0','#f6d5b1','#ab775d');wood(0);rect(0,2,256,3,'#fff6');});
  tile(2,()=>{wash('#784533','#dca16c','#e4ac76','#b86f46','#6d3a29');wood(32);});
  tile(3,()=>{wash('#8b5137','#cf864f','#ebaa65','#ffce86','#d38c56','#fed696','#985f3c');wood(0);});
  tile(4,()=>{
   wash('#a3653e','#ffd890','#ffefb4','#ffce7b','#96563b');noise(4500,3);
   for(let i=0;i<256;i+=32){rect(i-1,0,6,256,'#551d0888');rect(i,0,4,256,'#482418');rect(i+4,0,1,256,'#ffbf70');}
   for(let i=0;i<257;i+=51){rect(0,i,256,5,'#74342099');rect(0,i,256,3,'#5b301f');}
   rect(0,0,256,256,grad(['#2c0d0088','#2c0d0000','#51290011','#36130088'],1));
  });
  tile(5,()=>{
   wash('#132043','#474486','#dc7a6c','#162638');oval(61,60,17,17,'#fff0bc');halo(61,60,51,'#fff8c474');
   for(let k=0;k<2;k++){
    for(let i=-4;i<256;){
     let w=8+floor(rnd()*27),h=124-rnd()*87+83*k;
     rect(i,h,w,260,k?'#13152b':'#302849');rect(i+2,h-4,w*.48,5,'#1b1833');
     if(rnd()<.25){rect(i+6,h-22,1,20,'#302849');rect(i+6,h-22,2,2,'#ff7a47');}
     for(let x=i+3;x<i+w-3;x+=5)for(let y=h+6;y<255;y+=5)if(rnd()<.5)rect(x,y,2.8,2.2,rnd()>.57?'#ffd193':'#acaeee88');
     i+=w;
    }
   }
   for(let i=0;i<115;i++)halo(rnd()*256,142+rnd()*114,3+rnd()*14,rnd()<.6?'#ea88c9be':'#99c5ff76');
  });
  tile(6,()=>{
   wash('#1e1822','#9fa4ac','#d7e3ea','#5f6e81','#211920');
   for(let y=0;y<=256;y+=32){rect(0,y,256,2,'#40404b');rect(0,y+2,256,1,'#fffffa');for(let x=(y%64)/2;x<=256;x+=44){rect(x,y,1.6,32,'#343744');rect(x+2,y+2,1,30,'#b0babc');}}
   noise(600,5);
  });
  tile(7,()=>{wash('#774731','#daad79','#ecc18e','#c78f5c','#8e5234');noise(9000,2);});
  function fish(ii){
   wash('#ebbf81','#ffefcc','#ffe7ad');noise(1200,2);
   rect(8,8,239,240,'#9b5029');rect(11,11,233,234,'#fff0c8');
   oval(126,131,102,52,'#a78c73');oval(126,125,105,53,ii?'#172832':'#a82718');
   oval(126,125,98,48,'#e5b96b');oval(126,126,95,46,ii?'#1d3844':'#a82718');
   for(let i=0;i<2;i++){
    p.save();p.translate(99+i*57,107+i*21);p.rotate(-.56);oval(3,15,61,21,'#41171977');oval(0,5,51,22,'#fffbeb');
    oval(0,-10,62,19,ii?'#e19d26':'#db4d18');oval(0,-15,62,17,ii?'#ffe47b':'#ff863b');
    if(ii){rect(-13,-32,26,59,'#242927');rect(6,-32,3,59,'#6f746a');}
    else for(let j=-37;j<50;j+=16)oval(j,-16,2,14,'#ffd6b9',.65);p.restore();
   }
   letters(ii?'厚焼玉子':'炙りサーモン',51,36,'#3e251d',202);letters(ii?'TAMAGO':'SALMON',225,29,'#a62919');rect(207,174,21,24,'#b6331a');
  }
  tile(8,()=>fish(0));tile(9,()=>fish(1));
  tile(10,()=>{
   wash('#dca774','#fff3c3','#e3c89a','#818482');oval(164,90,49,49,'#ce4b27');
   for(let j=0;j<3;j++){for(let i=0;i<256;i++){let y=109+28*j+6*sin(i/20+2*j)+abs(i-100)*(.25+.08*j)+rnd()*4;rect(i,y,1,256,['#916652','#86544a','#294642'][j]);}}
   for(let i=0;i<256;i+=2){let h=174+sin(i/34)*11;rect(i,h,2,128,'#4a767b');}
   for(let i=0;i<170;i++)rect(rnd()*256,180+rnd()*80,rnd()*38,1,'#f7deb150');
   for(let i=0;i<180;i++)oval(rnd()*96,rnd()*60,rnd()*11,6,i%2?'#fa9071':'#a33423');
   noise(3800,3);
  });
  tile(11,()=>{
   wash('#c9b6aa','#fffff8','#fff','#ccc7c5','#796e65');
   rect(0,157,256,24,'#134581');rect(0,187,256,6,'#134581');
   for(let i=0;i<4;i++){
    let x=30+64*i;oval(x,103,23,28,'#5e6074');rect(x-23,93,46,21,'#5e6074');
    oval(x,103,20,26,'#153451');rect(x-20,94,40,19,'#153451');rect(x-16,88,31,6,'#e5fbffaa');
   }
  });
  tile(12,()=>{
   wash('#9b4330','#ffcb7c','#ffecb7','#fffccc','#ffedaa','#ffc46f','#993b1e');
   for(let i=0;i<=256;i+=15){rect(0,i,256,3.5,'#722b14ca');rect(0,i+3.5,256,2.8,'#fffff8ac');}
   for(let i=0;i<256;i+=32)rect(i,0,1,256,'#60350124');
  });
  tile(13,()=>{
   wash('#b69c87','#ffffed','#eecfb8','#fff0d6','#cab99a');
   for(let i=0;i<256;i++){rect(i,0,1,256,rnd()<.45?'#0001':'#fff2');}
   noise(2700,1);rect(0,225,256,4,'#fff6');
  });
  tile(14,()=>{wash('#392420','#aa9d8d','#ebddc8','#ffefe0','#978e87','#403c41','#ab9379');noise(2400,51);});
  tile(15,()=>{wash('#431214','#ce5342','#ad3229','#6a1818','#812221','#3c1117');noise(2800,5);for(let i=8;i<256;i+=24){rect(i,0,2,256,'#451a166e');rect(i+2,0,1,256,'#ffb18247');}});
  for(let i=0;i<6;i++){
   tile(16+i,()=>{
    wash('#bd7740','#ffe39d','#ffefbe','#fff5cb','#f4b361');
    rect(8,11,240,234,'#70260e');rect(11,16,234,224,'#ffdf93');rect(14,21,228,214,'#973716');rect(15,23,226,210,'#fff0bd');
    letters(rooms[i][0],91,41,'#743016',208);
    letters(i===5?'4':rooms[i][1],201,101,'#86291a',193);
    noise(500,2);
   });
   tile(22+i,()=>{
    const c='#ffedb9';
    let tone='#'+rooms[i][2].toString(16);rect(0,0,256,256,tone);noise(4000,1);
    for(let j=0;j<256;j+=13)rect(j,0,1,256,'#0001');
    for(let k of [72,66]){p.lineWidth=k===72?5:2;p.strokeStyle=c;p.beginPath();p.arc(128,122,k,0,tau);p.stroke();}
    for(let j=0;j<6;j++){let a=j*PI/3;oval(128+35*sin(a),122+35*cos(a),14,23,c,-a);}
    oval(128,122,18,18,tone);oval(128,122,12,12,c);rect(0,226,256,3,'#ffe9bd99');rect(0,231,256,1,c);
    wash('#1c1210a0','#00000000','#fff2','#1c12102b');
   });
  }
  tile(28,()=>{wash('#14252e','#3b4449','#142532');for(let i=0;i<256;i+=20){rect(i,0,6,256,'#111c26');rect(i+7,0,5,256,'#869aa3');}});
  tile(29,()=>{wash('#4d2313','#c5814c','#7b4c36');wood(64);});
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=4;
  const w=canvas(256,256),g=w.getContext('2d'),d=g.createRadialGradient(128,128,0,128,128,128);
  for(let [i,a] of [[0,.87],[.18,.56],[.35,.23],[.65,.063],[1,0]])d.addColorStop(i,'rgba(255,255,255,'+a+')');
  g.fillStyle=d;g.fillRect(0,0,256,256);
  return [
   new T.MeshBasicMaterial({map,vertexColors:true,toneMapped:false,side:T.DoubleSide}),
   new T.MeshBasicMaterial({map:new T.CanvasTexture(w),vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,side:T.DoubleSide}),
   new T.MeshBasicMaterial({map:new T.CanvasTexture(w),vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,opacity:.93,side:T.DoubleSide})
  ];
 }
 // Quad batch builder in belt coordinates. Scale factors are in linear color.
 function brush(material,route){
  const vertices=[],uv=[],color=[],idx=[];
  const rgb=new T.Color(),glow=material.transparent;
  function quad(a,b,c,d,m,f=1,id=0,v0=1,v1=0){
   const n=vertices.length/3;
   idx.push(n,n+1,n+2,n,n+2,n+3);
   const x=glow?0:((id%8)+.01)/8,X=glow?1:x+.98/8;
   const y=glow?0:1-(floor(id/8)+.99)/4,Y=glow?1:y+.98/4;
   uv.push(x,y+(Y-y)*v0,X,y+(Y-y)*v0,X,y+(Y-y)*v1,x,y+(Y-y)*v1);
   rgb.setHex(m).convertSRGBToLinear();
   for(let p of [a,b,c,d]){
    let e=f*(p[3]===undefined?1:p[3]);
    vertices.push(p[0]+(route?route.x(p[2]):0),p[1],-p[2]);color.push(rgb.r*e,rgb.g*e,rgb.b*e);
   }
  }
  function face(x,y,s,w,h,m,f=1,i=0){
   quad([x-w/2,y+h/2,s],[x+w/2,y+h/2,s],[x+w/2,y-h/2,s],[x-w/2,y-h/2,s],m,f,i);
  }
  function side(x,y,s,d,h,m,f=1,i=0){
   let k=(x>0?-1:1)*d*.5;
   quad([x,y+h*.5,s-k],[x,y+h*.5,s+k],[x,y-h*.5,s+k],[x,y-h*.5,s-k],m,f,i);
  }
  function top(x,y,s,w,d,m,f=1,i=0){
   quad([x-w/2,y,s-d/2],[x-w/2,y,s+d/2],[x+w/2,y,s+d/2],[x+w/2,y,s-d/2],m,f,i);
  }
  function box(x,y,s,w,h,d,m,f=1,i=0){
   top(x,y+h*.5,s,w,d,m,f,i);
   top(x,y-h*.5,s,w,d,m,f*.28,i);
   side(x-w*.5,y,s,d,h,m,f*.77,i);side(x+w*.5,y,s,d,h,m,f*.62,i);
   face(x,y,s-d*.5,w,h,m,f*.84,i);face(x,y,s+d*.5,w,h,m,f*.45,i);
  }
  function tube(x,y,s,r,h,m,f=1,n=10,r2=r,tex=0,topCap=false){
   for(let i=0;i<n;i++){
    let a=i*tau/n,b=(i+1)*tau/n,t=cos(a),u=sin(a),v=cos(b),w=sin(b),
     l=.7+sin(-a+.25)*.3,gl=pow(max(0,cos(a+1)),17);
    let A=[x+r2*t,y+h,s+r2*u],B=[x+r2*v,y+h,s+r2*w];
    quad(A,B,[x+r*v,y,s+r*w],[x+r*t,y,s+r*u],m,f*(l+gl*.82),tex);
    if(topCap&&i%2===0)quad(A,B,[x+r2*cos(b+tau/n),y+h,s+r2*sin(b+tau/n)],[x,y+h,s],m,f);
   }
  }
  function bake(){
   const g=new T.BufferGeometry();g.setIndex(idx);
   for(let [name,buf,size] of [['position',vertices,3],['color',color,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(buf,size));
   return new T.Mesh(g,material);
  }
  return {quad,side,face,top,box,tube,bake};
 }
 function diningRoom(k,route,mats){
  const a=k*18,s=a+9,z=max(0,min(5,floor(k/10))),[name,kanji,banner,lamp,wood,warm]=rooms[z];
  const night=z===4,tea=z===1,hot=z===2,rail=z===3||z===0||z===5,vip=z===5;
  const base=brush(mats[0],route),bloom=brush(mats[1],route),ao=brush(mats[2],route),{quad,face,side,top,box,tube}=base;
  const ivory=0xfff4de,white=0xffffff,black=0x311e1c,bronze=0xe2a058,dark=0x673622,pale=0xe3b277;
  const light=night?.63:1,rand=random(k+3);
  function glow(x,y,t,w,h,c,f=.5){bloom.face(x,y,t,w,h,c,f);}
  function contact(x,y,t,r){
   ao.top(x,y+.035,t,r*3.8,r*4.25,0x1d0d03);
   ao.top(x-.05,y+.044,t-.09,r*2.55,r*2.77,0x321509);
  }
  function cable(x,t,bottom){
   box(x,(12.4+bottom)/2,t,.056,12.4-bottom,.056,black,.75);
  }
  function lantern(x,y,t,r,col){
   const h=1.58*r,dy=y+h;
   cable(x,t,dy);tube(x,dy-.05,t,.49*r,.19,dark,.55,10,.45*r);
   tube(x,y-h-.17,t,.42*r,.19,black,1,10,.49*r);
   const levels=[[-1,.45,.47],[-.89,.74,.76],[-.62,.95,1.03],[0,1,1.04],[.62,.95,1.03],[.89,.74,.78],[1,.45,.5]];
   for(let i=0;i<12;i++){
    const p=i*PI/6,q=(i+1)*PI/6;
    const edge=(t)=>.79+.38*cos(t+.94);
    for(let j=1;j<levels.length;j++){
     const [u,v,l]=levels[j],[u1,v1,l1]=levels[j-1];
     const pt=(a,b,f,d)=>[x+cos(a)*r*b,y+h*f,t+sin(a)*r*b,d*edge(a)];
     quad(pt(p,v,u,l),pt(q,v,u,l),pt(q,v1,u1,l1),pt(p,v1,u1,l1),col,.91,12,u*.5+.5,u1*.5+.5);
    }
   }
   glow(x*.95,y,t-r*1.43,7.5*r,9*r,col,.28);
   glow(x,y,t-r*1.45,12*r,14*r,col,.13);
  }
  function dish(x,y,t,r,m){
   if(y<0)contact(x,y,t,r);
   tube(x,y,t,r*.48,.14*r,m,.8,12,r);tube(x,y+.14*r,t,r,.065*r,m,1.3,12,r,0,true);
  }
  function cup(x,y,t,m=0x9ea17c){
   contact(x,y,t,.59);
   tube(x,y,t,.38,.12,black,.62,10,.4);
   tube(x,y+.11,t,.44,.86,m,1.08,14,.51,14);
   tube(x,y+.817,t,.521,.021,0xc4a875,1,14,.521);
   tube(x,y+.671,t,.508,.029,0x536845,1,14,.508);
   tube(x,y+.97,t,.51,.042,m,1.2,10,.51,0,true);
   tube(x,y+1.012,t,.44,.01,0x493523,.7,10,.44,0,true);
  }
  function cruet(x,y,t){
   contact(x,y,t,.58);
   tube(x,y,t,.46,.85,0x44221c,.94,12,.29,14);
   tube(x,y+.85,t,.35,.18,0xc02f1d,1,12,.31,0,true);
   tube(x,y+.16,t,.456,.034,0xbe7837,.76,12,.454);
   box(x+.17,y+.97,t,.71,.08,.19,0xad2d1f);
   face(x,y+.52,t-.379,.31,.39,ivory,.85);
   face(x,y+.52,t-.407,.19,.24,0xb4351f,.9);
  }
  function chopsticks(x,y,t){
   contact(x,y,t,.69);
   tube(x,y,t,.45,1.03,black,.8,12,.53,1,true);
   tube(x,y+1,t,.55,.058,bronze,1,12,.55);
   for(let i=0;i<13;i++){
    let a=i*tau/13,l=.78+.43*rand(),dx=cos(a)*.42,dt=sin(a)*.42,
    X=x+dx,T=t+dt,Y=y+l+1,C=x+dx*1.43,S=t+dt*1.43;
    quad([C-.056,Y,S],[C+.056,Y,S],[X+.046,y+.98,T],[X-.046,y+.98,T],pale,.75+rand()*.63);
    quad([C,Y,S-.054],[C,Y,S+.054],[X,y+.98,T+.043],[X,y+.98,T-.043],pale,.65+rand()*.48);
   }
  }
  function leafy(x,y,t){
   contact(x,y,t,.76);
   tube(x,y,t,.52,.83,0x815031,1,10,.72,14,true);
   for(let i=0;i<17;i++){
    let a=rand()*tau,w=.5+rand()*.83,X=x+w*cos(a),S=t+w*sin(a),Y=y+2+rand()*1.65;
    const f=i%2?0x518347:0x2f6243,u=(X+x)/2,v=(S+t)/2,r=(Y+y)/2+.62;
    quad([x,y+.74,t,.34],[u-.14,r,v,.63],[X,Y,S,1.39],[u+.16,r,v,.91],f,.8+rand()*.4);
    quad([X,Y,S,1.2],[u-.14,r,v,.71],[X-.19,Y-.46,S,.98],[X-.13,Y-.14,S,1.09],f,.86);
    quad([X,Y,S,1.4],[u+.16,r,v,.9],[X+.19,Y-.46,S,1.05],[X+.14,Y-.14,S,1.2],f,.84);
   }
  }
  // Mortised ceiling, bright rice-paper screens and inlaid rails
  for(let j=0;j<3;j++){
   let t=a+3+6*j;
   top(0,13.08,t,43,6.06,night?0x453c51:tea?0xf1cb90:0xf3c0a6,night?.42:.78,2);
   top(0,-6,t,43,6.06,wood,.4,1);
   box(0,12.66,t-3,42,.77,.45,wood,.79,1);
   face(0,12.64,t-3.235,42,.052,bronze,.44);
   for(let e of [-1,1]){
    box(e*5.7,12.11,t,.64,.96,6.02,wood,.9,1);
    box(e*4.88,12.74,t,.2,.21,6.02,wood,.51);
    side(e*5.34,11.78,t,6,.055,warm,1.2);
    side(e*19.4,3.9,t,6.01,18.6,white,light*.78,night?5:e===1?7:6);
    side(e*19.3,5.36,t,5.99,12.52,white,e>0?1:.83,night?5:e<0?(hot||j===1?6:7):4);
    side(e*19.18,1.4,t,6,.72,wood,.71,1);
    box(e*19,5.35,t-3,.53,15,.45,wood,.93,1);
    box(e*18.9,10.1,t,.56,.6,6.02,wood,.85,1);
    if(night||tea)box(e*18.81,3.26,t,.61,.3,6.02,wood);
    for(let ll=0;ll<3;ll++){
     let u=t+ll*2-2;
     const l=v=>light*(.76+.28*cos((v-a)*.615));
     const X=e*5.87,Y=e*12.54,H=-.245;
     quad([X,H,u-1,l(u-1)],[X,H,u+1,l(u+1)],[Y,H,u+1,l(u+1)],[Y,H,u-1,l(u-1)],white,1,3);
     side(e*5.51,-3.4,u,2.02,6.31,wood,.5,1);
     top(e*5.95,-.214,u,.88,2.01,white,.47,1);
     top(e*6.06,-.195,u,.046,2.01,bronze);
    }
   }
  }
  box(0,12.06,a,42,.9,.88,wood,.75,1);
  box(0,11.7,a,42,.15,1,wood,.84);
  for(let e of [-1,1]){
   box(e*12.1,3.6,a,.68,17.3,.68,wood,1,1);
   box(e*12.1,10.7,a,.99,.29,.99,dark);
   box(e*12.1,10.51,a,.77,.11,.77,bronze);
   box(e*12.1,10.2,s,.73,.91,18,wood,.63,1);
   box(e*12.1,9.64,s,.59,.17,18,wood,.55,1);
   lantern(e*(night?5.2:4.45),8.65,a+(e===1?3:2),night?1.03:1.13,lamp);
   if(vip)lantern(e*3.72,8.54,a+11,.93,0xff733b);
   if(!rail||e>0)lantern(e*10.24,7.59,a+11,.88,k%3===0&&z!==1?0xff683d:lamp);
  }
  if(!night&&k%2===0){
   box(0,12.05,a+9,2.24,.34,2.24,dark);
   top(0,11.85,a+9,1.84,1.84,lamp,1.9);
   glow(0,11.5,a+9,6,5,lamp,.22);
  }
  // Kitchen pass, noren, tiled wash station and trays.
  for(let j=0;j<3;j++){
   let t=a+3+6*j;
   box(-11.86,8.26,t,.38,3,5.99,wood,.72,1);
   box(-11.75,6.85,t,.57,.27,6.01,dark);
   for(let l=0;l<2;l++){
    let u=t-1.5+3*l;
    side(-11.47,5.64,u,2.92,2.93,white,.97,22+z);
    side(-11.46,4.21,u,2.93,.035,bronze);
    side(-11.42,5.62,u+1.43,.07,2.93,black,.63);
    for(let d of [-1,.1,1])side(-11.46,7.16,u+d,.16,.47,banner);
   }
   box(-12.31,-1.6,t,3.37,5.13,6.02,wood,.8,1);
   box(-12.24,.98,t,3.44,.21,6.02,white,.84,3);
   side(-10.5,.68,t,6,.085,bronze);
   box(-18,1,t,2.58,4.01,5.98,white,.69,14);
   if(!night){
    box(-17.77,7.19,t,3,2.21,5.98,white,.68,14);
    side(-16.17,7.43,t,5.6,1.08,white,.71,28);
    side(-16.08,6.11,t,5.57,.21,0xfffbcb,1.7);
    glow(-15.9,5.94,t,6,5,hot?0xff8351:0xffebc1,.19);
   }
   if(j===1&&k%2===0){
    box(-12.7,1.17,t,2.2,.15,5.54,black);
    for(let n=0;n<4;n++){
     const u=t-1.9+n*1.24;
     tube(-12.49,1.22,u,.58,.34,ivory,1,10,.54,0,true);
     tube(-12.53,1.5,u,.53,.28,n%2?0xff7d38:0xbb2923,1.3,10,.5,0,true);
    }
    for(let e of [-1,1])box(-12.29,2.07,t+e*2.73,2.25,1.95,.074,white,.95,14);
    box(-12.27,3.06,t,2.29,.16,5.58,white,1.2,14);
    side(-11.16,2.89,t,5.48,.071,0xfff7db,2);
    glow(-11.05,2.84,t,4,1,0xfff7db,.34);
   }else if(j===0){
    for(let d of [-1.1,1.1])for(let i=0;i<5;i++)dish(-12.33,1.09+.19*i,t+d,.92,i===4?ivory:0x83939a);
   }else if(j===2){
    for(let i=0;i<3;i++)cruet(-11.56,1.07,t-1.32+1.32*i);
    if(hot||tea)leafy(-12.7,1.04,t);
   }
  }
  if(rail){
   for(let j=0;j<6;j++){
    let t=a+1.5+3*j;
    box(-7.08,4.6,t,2.61,.39,3.025,white,.84,14);
    side(-5.76,4.58,t,3.01,.09,0x302427);
    side(-5.74,4.71,t,3.01,.047,0xfff0c7,.98);
    for(let e of [-1,1])box(-7.08+e*.91,4.83,t,.16,.12,3.05,0x513c30);
   }
   box(-8.78,2.08,a,.27,4.75,.32,dark,.75,14);
   box(-7.72,4.34,a,2.97,.27,.32,white,.64,14);
   box(-8.78,0,a,.68,.48,.66,dark,1,14);
  }
  chopsticks(-7.57,-.23,s-4);
  cruet(-7.48,-.23,s-2.52);
  cup(-7.05,-.23,s+4.32);
  if(k%2!==0){
   cup(-8.37,-.23,s+4.4);
   dish(-8.54,-.24,s+1.73,1.03,ivory);
  }else{
   const tx=-7.71,t=s+1;
   contact(tx,-.234,t,.75);
   tube(tx,-.234,t,.59,.21,white,.85,12,.52,14,true);
   tube(tx,-.03,t,.3,1.98,0x4b4842,1,10,.27,14,true);
   tube(tx,1.35,t,.34,.26,white,.79,10,.34,14);
   box(tx+.43,1.91,t,1.28,.25,.29,0x7f7366,1,14);
   tube(tx+.89,1.56,t,.2,.42,0x4a403b,1,10,.2,14);
  }
  // Booth tables. Ribbed leather, handbills, woven bamboo mats.
  if(!night){
   box(18.74,5.8,s,1,7.5,7.2,black,.8,1);
   side(17.94,5.8,s,6.7,7,ivory,.89,10);
   if(k%2===0)leafy(16.74,.1,s+6);
   box(14.8,-1.82,a,7.1,7.12,2.1,wood,.91,1);
   for(let e of [-1,1]){
    box(14.8,.09,a+e*1.26,6.95,3.28,.6,white,.82,15);
    box(14.8,-1.98,a+e*2.86,7.02,1.2,3.7,white,.74,15);
   }
   box(14.8,1.81,a,7.27,.25,2.79,wood,1,1);
   box(14.8,1.91,a,7.18,.17,2.28,bronze,.76);
  }
  box(14.56,-.69,s,7.58,1.04,8.92,wood,1,1);top(14.6,-.148,s,7.58,8.92,white,.85,3);
  for(let e of [-1,1]){
   const t=s+2.82*e;
   top(12.21,-.13,t,5.35,2.72,black,.82,1);
   dish(11.53,-.12,t,1.04,e===1?ivory:banner);
   cup(13.76,-.12,t);
   for(let d of [-.09,.09])box(9.89,-.072,t+d,1.83,.095,.068,pale);
  }
  if(k%2!==0&&(night||tea||k%3===0))leafy(9.36,-.23,a+1.02);
  if(k%2)chopsticks(7.62,-.23,s+1.85);else cup(7.82,-.23,s+2.41);
  cruet(7.82,-.23,s+.35);
  if(k%2===0){
   box(9.42,1.89,a+4,.34,3.86,2.91,dark,1,1);
   side(9.095,1.89,a+4,2.5,3.61,white,.9,8+(k%4===0?1:0));
  }
  if((k+2)%3===0){
   const x=8.94,t=a+6.47;
   for(let e of [-1,1])cable(x+e*1.42,t,7.88);
   box(x,6.56,t,4.63,2.98,.61,black,.9,1);
   face(x,6.56,t-.46,4.32,2.65,white,1.17,16+z);
   glow(x,6.54,t-.68,8.22,5.32,0xffb54d,.19);
  }
  const g=new T.Group();g.add(base.bake(),bloom.bake(),ao.bake());return g;
 }
 // The miniature express runs in the opposite direction, with its own light.
 function express(scene,route,mats){
  const b=brush(mats[0]),light=brush(mats[1]),{quad,box,face,side,top}=b;
  const blue=0x183d86,white=0xfffef9,steel=0x817971;
  const base=-7.08,y=4.92;
  function engine(t,dir){
   const profile=[[0,.19,.26],[.24,.66,.36],[.86,.95,.57],[1.49,1.05,.75],[2.33,1.13,1.57],[2.73,1.14,1.74],[3.24,1.14,1.78]];
   for(let j=1;j<profile.length;j++){
    const [u,w,h]=profile[j-1],[v,W,H]=profile[j];
    for(let i=0;i<14;i++){
     let p=-PI/2+i*PI/14,q=-PI/2+(i+1)*PI/14,
       m=(j===4&&i>3&&i<10)?0x14243f:i===1&&j>2?blue:white;
     function point(d,r,h,a){return [base+r*sin(a),y+.07+h*pow(max(0,cos(a)),.53),t+dir*d,.68+.65*cos(a+.35)];}
     quad(point(v,W,H,p),point(v,W,H,q),point(u,w,h,q),point(u,w,h,p),m);
    }
    for(let e of [-1,1])quad([base+e*w,y+.08,t+dir*u],[base+e*W,y+.08,t+dir*v],[base+e*W,y-.06,t+dir*v],[base+e*w,y-.06,t+dir*u],steel,.8);
    top(base,y-.06,t+dir*(u+v)/2,2*w,v-u,steel,.49);
   }
   for(let e of [-1,1]){
    face(base+e*.63,y+.32,t+dir*.54,.28,.105,0xfaffff,2.1);
    light.face(base+e*.63,y+.32,t+dir*.41,1.92,1.41,0xbbeaff,.7);
   }
  }
  engine(0,1);
  for(let i=0;i<4;i++){
   let t=6.42+i*6.65;
   box(base,y+.74,t,2.28,1.6,6.36,white,.96);
   box(base,y+1.63,t,1.86,.18,6.35,white);
   for(let e of [-1,1]){
    side(base+e*1.148,y+.75,t,6.35,1.59,white,1.07,11);
    quad([base+e*.93,y+1.72,t-3.17],[base+e*.93,y+1.72,t+3.17],[base+e*1.14,y+1.54,t+3.17],[base+e*1.14,y+1.54,t-3.17],white,1.35);
    side(base+e*1.15,y+.04,t,6.33,.12,steel,.63);
    side(base+e*1.16,y+1.32,t,6.33,.05,0xdad5cc);
    side(base+e*1.16,y+.74,t+2.76,.081,1.33,steel,.75);
   }
   if(i!==3)box(base,y+.82,t+3.32,2.07,1.59,.37,steel,.74,28);
   box(base,y+1.8,t-.26,1,.16,1.84,0xc4bfb8,.83,14);
  }
  engine(29.55,-1);
  const train=new T.Group();scene.add(train);
  for(const data of [b,light]){
   const part=data.bake();train.add(part);part.frustumCulled=false;
   const pos=part.geometry.attributes.position;
   part.userData.raw=pos.array.slice();pos.setUsage(T.DynamicDrawUsage);
  }
  return (s,time)=>{
   let t=12-(time*13+s+98)%166+98+s;
   train.visible=t>-42&&t<148||t>540&&t<688||t>900&&t<1048;
   if(!train.visible)return;
   train.position.z=-t;
   for(let part of train.children){
    const raw=part.userData.raw,pos=part.geometry.attributes.position;
    for(let i=0;i<raw.length;i+=3)pos.array[i]=raw[i]+route.x(t-raw[i+2]);
    pos.needsUpdate=true;
   }
  };
 }
 function create(scene,route){
  const mats=textures(),bays=[];
  for(let k=-2;k<=66;k++){
   const g=diningRoom(k,route,mats);
   scene.add(g);bays.push(g);g.visible=false;
  }
  const train=express(scene,route,mats);
  return {update(s,time=0){
   train(s,time);
   for(let i=0;i<bays.length;i++){
    const dist=(i-2)*18-s;
    bays[i].visible=dist>-31&&dist<111;
   }
  }};
 }
 window.SushiRestaurant={create};
})();
