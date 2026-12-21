// Condiments, counter hazards and pickups. Geometry and materials are shared
// by the small number of active copies of each item on the belt.
(() => {
  'use strict';
  const T=THREE,{PI,sin,cos,abs,max,min}=Math,TAU=2*PI;
  const rgb=n=>new T.Color(n).convertSRGBToLinear();
  const physical=(props={})=>new T.MeshStandardMaterial({roughness:.31,envMapIntensity:.68,vertexColors:true,...props});
  const decal=(map,glow=false)=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,
    blending:glow?T.AdditiveBlending:T.NormalBlending});
  function paint(w,h,fn){
    const a=document.createElement('canvas');a.width=w;a.height=h;
    const c=a.getContext('2d');let seed=193;
    const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
    fn(c,w,h,rand);
    const t=new T.CanvasTexture(a);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;
  }
  function path(c,points,fill,stroke,width){
    c.beginPath();
    for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[0]);
    c.closePath();if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
  }
  function radial(c,x,y,r,colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function mesh(parent,geometry,material,x=0,y=0,z=0){
    // Match the plate shader variants so no new PBR program is needed mid-race.
    if(material.vertexColors&&!geometry.attributes.color){
      const color=new Float32Array(geometry.attributes.position.count*3);color.fill(1);
      geometry.setAttribute('color',new T.BufferAttribute(color,3));
    }
    const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
  }
  function flat(parent,mat,w,h,y,z=0){
    const d=mesh(parent,new T.PlaneGeometry(w,h,4,4),mat,0,y,z);d.rotation.x=-PI/2;return d;
  }
  // A lathed ceramic vessel uses one flecked glaze and a separate tea surface.
  function cup(g,shadow){
    flat(g,shadow,2.8,2.8,.016,.09);
    const profile=[[0,.021],[.43,.021],[.525,.023],[.545,.045],[.536,.116],[.59,.134],[.662,.189],[.703,.285],
      [.742,.59],[.77,.92],[.79,1.19],[.81,1.32],[.808,1.354],[.788,1.379],[.76,1.381],[.727,1.37],[.713,1.34],[.69,1.04],[.64,.32],[0,.31]];
    const glaze=paint(512,256,(c,w,h,rand)=>{
      const grad=c.createLinearGradient(0,0,0,h);
      ['#a6aa68','#e7e5bc','#436049','#ced3a4','#b0b589','#667c58','#aeba83','#61775c','#47604e','#d8ba88'].forEach((v,i)=>grad.addColorStop(i/9,v));
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      for(let i=0;i<300;i++){
        c.fillStyle=i%2?'#323a2b14':'#ffffdc24';
        c.fillRect(0,rand()*h,w,.3+rand()*1.6);
      }
      for(let i=0;i<18000;i++){
        c.fillStyle=i%4?'#ffffe41f':'#39432885';
        c.fillRect(rand()*w,rand()*h,.35+rand()**5*1.5,.65+rand()**5*2);
      }
      // Hand-painted dark and metallic rings just under the lip.
      for(let [y,sz,col] of [[68,8,'#284b40'],[71,2,'#edb659'],[81,2,'#203c31'],[151,3,'#253d29'],[158,2,'#d5b060']]){
        c.fillStyle=col;c.fillRect(0,y,w,sz);
      }
      for(let i=0;i<8;i++){
        c.save();c.translate(i*64+32,115);c.scale(1,1.34);c.rotate(-.34);c.fillStyle='#1a382d';
        for(let j=0;j<5;j++){c.beginPath();c.ellipse(0,-15,6,14,0,0,TAU);c.fill();c.rotate(TAU/5);}
        c.fillStyle='#eec379';c.beginPath();c.arc(0,0,5,0,TAU);c.fill();c.restore();
      }
    });
    const vessel=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48);
    for(let i=0;i<vessel.attributes.uv.count;i++){
      const j=i%profile.length;
      vessel.attributes.uv.setY(i,j<=11?.82*profile[j][1]/1.32:.82+.18*(j-11)/8);
    }
    mesh(g,vessel,physical({map:glaze,roughness:.22}));
    const tea=paint(128,128,(c,w,h,rand)=>{
      radial(c,64,64,65,['#b5b936','#878f21','#808520','#5e6819','#223110']);
      for(let i=0;i<100;i++){
        const a=rand()**2*TAU,r=52+rand()*9;
        c.beginPath();c.arc(64+cos(a)*r,64+sin(a)*r,rand()*2,0,TAU);c.strokeStyle='#e8e890aa';c.stroke();
      }
    });
    mesh(g,new T.CircleGeometry(.731,48),physical({map:tea,roughness:.115}),0,1.235).rotation.x=-PI/2;
    const steam=paint(128,256,(c,w,h)=>{
      for(let j=0;j<3;j++)for(let i=0;i<100;i++){
        const f=i/100,t=f*8+j*2.36;
        c.fillStyle='rgba(255,247,220,'+(.022*(1-f))+')';
        c.beginPath();c.arc(32+j*28+sin(t)*15+f*16,244-231*f,4+14*f,0,TAU);c.fill();
      }
    });
    const mist=new T.Sprite(new T.SpriteMaterial({map:steam,depthWrite:false,blending:T.AdditiveBlending}));
    mist.position.set(0,1.84,0);mist.scale.set(.92,1.22,1);g.add(mist);
  }
  function soy(g){
    const pos=[],idx=[],tints=[];
    function pool(x,z,r,t){
      const n=r>.6?90:16;
      const offset=pos.length/3;
      const profile=[[.001,.049,0x240e08],[.45,.048,0x1a0803],[.78,.044,0x240a01],[.93,.042,0x4c1705],[.99,.034,0x762701],[1,.017,0x401602]];
      for(let j=0;j<profile.length;j++)for(let i=0;i<=n;i++){
        const a=i/n*TAU,[k,h,col]=profile[j],b=k*r*(r<.6 ? 1+.11*cos(2*a+t) : .89+.095*sin(3*a+t)+.152*sin(5*a+3*t)+.061*sin(9*a)+.026*cos(14*a+t));
        pos.push(x+b*sin(a),h*(r>.6?1:.76)+.007*sin(a*4+t)*k,z+b*cos(a));tints.push(...rgb(col).toArray());
        if(i&&j){
          const p=offset+j*(n+1)+i;
          idx.push(p-n-2,p,p-n-1,p,p-n-2,p-1);
        }
      }
    }
    pool(0,0,1.414,1.5);
    for(let i=0;i<15;i++){
      const a=i*2.152+.22*cos(i*2.71),b=1.46+.16*sin(i*21.22);
      pool(b*sin(a),b*cos(a),.033+.058*(1+sin(7.9*i+.1)),i);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    geometry.setIndex(idx);geometry.computeVertexNormals();
    mesh(g,geometry,physical({vertexColors:true,roughness:.095,envMapIntensity:.34}));
  }
  function chops(g){
    const tex=paint(128,1024,(c,w,h,rand)=>{
      c.fillStyle='#e8ba7e';c.fillRect(0,0,w,h);
      for(let i=0;i<900;i++){
        c.fillStyle=i%2?'#68370d27':'#fff3bc41';c.fillRect(rand()*w,rand()*h,.2+rand()*1.6,13+rand()*200);
      }
      for(let y=927;y<=1008;y+=14){c.fillStyle='#8f5229';c.fillRect(0,y,w,4);c.fillStyle='#ffd5a1';c.fillRect(0,y+4,w,3);}
      for(let [y,col] of [[627,'#42220e'],[621,'#ffc258'],[611,'#481b0f'],[603,'#ffc258'],[592,'#40100b'],[575,'#9a1e12'],[542,'#581405'],[535,'#f0be55'],[529,'#721805'],[520,'#270e07']]){
        c.fillStyle=col;c.fillRect(0,0,w,y);
      }
      for(let i=0;i<20;i++){
        c.strokeStyle='#c3833f';c.lineWidth=3;
        c.beginPath();c.arc((i%3)*53,240+36*(i/3|0),15,0,TAU);c.stroke();
      }
    });
    const stick=new T.CylinderGeometry(.177,.075,13,16,12).translate(0,6.5,0);
    const mat=physical({map:tex,roughness:.37});
    mesh(g,stick,mat);mesh(g,stick,mat);
    const warning=paint(256,256,c=>{
      radial(c,128,128,128,['#ff331400','#f5300a64','#fb3d18a5','#ff240000']);
      c.strokeStyle='#9f1600';c.lineWidth=13;c.beginPath();c.arc(128,128,93,0,TAU);c.stroke();
      c.lineWidth=7;c.strokeStyle='#ffec99';c.setLineDash([26,10]);c.stroke();c.setLineDash([]);
      c.translate(128,128);c.rotate(PI*.25);c.fillStyle='#ffb75e';
      for(let i=0;i<2;i++){c.fillRect(-50,-6,100,12);c.rotate(PI/2);}
    });
    flat(g,decal(warning),3.35,3.35,.034);
    const shade=paint(256,128,c=>{
      radial(c,68,64,58,['#170a02c9','#2a180661','#310a0000']);
      radial(c,183,64,58,['#170a02c9','#2a180661','#310a0000']);
    });
    flat(g,decal(shade),3,1.5,.039);
  }
  function arrows(g,ramp){
    const w=512,h=640;
    const tx=paint(w,512,c=>{
      c.scale(1,512/h);
      const center=ramp?'#ff9335':'#a5ff29',edge=ramp?'#ff3800':'#31e129',bg=ramp?'#6a2005':'#073727';
      c.fillStyle='#20150b';c.fillRect(0,0,w,h);
      c.fillStyle=bg;c.fillRect(13,10,w-26,h-20);
      for(let i=24;i<h-20;i+=14){c.fillStyle='#0000003f';c.fillRect(16,i,w-32,3);}
      for(let x of [7,w-32]){
        c.fillStyle=center;c.fillRect(x,7,25,h-14);
        c.fillStyle='#fffcd9';c.fillRect(x+4,7,5,h-14);
        for(let y=19;y<h-24;y+=44){
          path(c,[[x,y+12],[x+25,y],[x+25,y+16],[x,y+28]],'#271e0a');
        }
      }
      c.lineJoin='round';c.shadowBlur=24;c.shadowColor=edge;
      for(let i=0;i<3;i++){
        const y=i*175+37;
        const shape=[[64,y+123],[256,y],[448,y+123],[448,y+203],[256,y+80],[64,y+203]];
        path(c,shape,center,edge,18);path(c,shape,center,'#fffbc4',7);
        path(c,[[70,y+126],[256,y+7],[442,y+126],[442,y+138],[256,y+20],[70,y+138]],'#ffffff');
      }
      c.fillStyle=center;c.fillRect(0,0,w,10);c.fillRect(0,h-10,w,10);
    });
    const slope=ramp?.29:0,depth=ramp?3.2:3.6,width=ramp?2.72:2.64;
    const d=flat(g,new T.MeshBasicMaterial({map:tx}),width,Math.hypot(depth,slope),.019+slope/2,ramp?depth/2:0);
    d.rotation.x+=Math.atan2(slope,depth);
    if(ramp){
      const f=new T.BoxGeometry(width,.3,depth),p=f.attributes.position;
      for(let i=0;i<p.count;i++)if(p.getZ(i)>0&&p.getY(i)>0)p.setY(i,-.148);
      f.computeVertexNormals();
      mesh(g,f,physical({color:rgb(0xac4915)}),0,.15,depth/2);
    }
    const spill=paint(128,128,c=>radial(c,64,64,64,ramp?['#ff721b90','#ff68305e','#ff720000']:['#b4ff2990','#84fd205e','#2cef1300']));
    flat(g,decal(spill,true),4.9,5.8,.024,ramp?depth/2:0);
  }
  function ginger(g,shadow){
    flat(g,shadow,2.3,1.7,.016);
    const halo=paint(128,128,c=>radial(c,64,64,64,['#ff4c88f3','#ff5788a0','#ff3d5e50','#ff999900']));
    flat(g,decal(halo,true),3.15,3.15,.028);
    // Overlapping, paper-thin ribbons of pickled ginger rolled into a rosette.
    const pos=[],idx=[],colors=[];
    for(let k=0;k<15;k++){
      const f=(k+1)/15,a=k*2.4,n=14,m=5,base=pos.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const u=i/n-.5,v=j/m,ang=a+u*(2.6-f*.7);
        const t=.26+u*.17+.74*cos(u*PI),curled=Math.pow(v,3.4);
        const rad=.025+f*(.14+.22*v+.32*curled*t)+u*.07+.013*sin(ang*7);
        const h=-.25+v*(.68-.24*f)*(.81+.19*t)-.103*curled*f+.018*sin(ang*5);
        pos.push(rad*sin(ang),h,rad*cos(ang));
        colors.push(...rgb(0xb11549).lerp(rgb(0xff5b85),min(1,v*1.07)).lerp(rgb(0xffdfd0),curled*.84).toArray());
        if(i&&j){const p=base+j*(n+1)+i;idx.push(p-n-2,p-n-1,p,p,p-1,p-n-2);}
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    mesh(g,geo,physical({roughness:.38,vertexColors:true,side:T.DoubleSide,emissive:rgb(0x66112c)}),0,1);
    const plus=paint(256,256,c=>{
      radial(c,128,128,128,['#ff3277e6','#ff306988','#ff758000']);
      c.lineJoin='round';
      const a=[[102,44],[154,44],[154,102],[212,102],[212,154],[154,154],[154,212],[102,212],[102,154],[44,154],[44,102],[102,102]];
      path(c,a,'#fff7ee','#ffeabb',34);path(c,a,'#fffbea','#dd1059',23);
    });
    const marker=new T.Sprite(new T.SpriteMaterial({map:plus,depthWrite:false}));
    marker.position.set(0,1.72,0);marker.scale.set(.95,.95,1);g.add(marker);
    const bloom=new T.Sprite(new T.SpriteMaterial({map:halo,depthWrite:false,blending:T.AdditiveBlending}));
    bloom.position.set(0,1,-.4);bloom.scale.set(2.5,2.5,1);g.add(bloom);
  }
  function create(scene,route){
    const shadow=decal(paint(128,128,c=>radial(c,64,64,64,['#170a03f4','#200b03d8','#240d0477','#16080100'])));
    const pools=new Map(),impacts=new WeakMap(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
    const constructors={cup,soy,chop:chops,pad:g=>arrows(g,false),ramp:g=>arrows(g,true),med:ginger};
    function checkout(name){
      let p=pools.get(name);
      if(!p){
        const g=new T.Group();constructors[name](g,shadow);
        pools.set(name,p={items:[g],used:0});scene.add(g);
      }
      if(p.used===p.items.length){
        const g=p.items[0].clone();p.items.push(g);scene.add(g);
      }
      const g=p.items[p.used++];g.visible=true;return g;
    }
    function update(race){
      for(const p of pools.values())p.used=0;
      const s=race.me.s,t=race.time;
      for(const o of race.objects){
        const d=o.s-s;
        if(d< -6||d>90||o.type==='med'&&(o.used&1))continue;
        const g=checkout(o.type),a=g.children;
        g.position.set(route.x(o.s)+o.x,0,-o.s);g.rotation.y=route.yaw(o.s);
        if(o.type==='chop'){
          const b=window.SushiRace.course.obstacle(o,t),side=o.x<0?-1:1;
          g.rotation.y=0;
          for(let i=0;i<2;i++){
            const offset=(2*i-1)*b.gap;
            a[i].position.set(offset,b.y,0);
            dir.set(side*7.2-offset*.84,8.2,-2+i*.34).normalize();
            a[i].quaternion.setFromUnitVectors(up,dir);
          }
          a[2].visible=b.warn||b.active;
          a[2].scale.setScalar(b.active?1:1.1+.093*sin(t*14));
          a[3].visible=b.y<2.72;a[3].scale.set(max(.37,b.gap*1.38),1,1);
        }else if(o.type==='cup'){
          // A rim impact sends the cup rocking away. Store the hit per race
          // entry so reusing a pooled mesh never transfers motion to the next cup.
          if(o.used&1){
            if(!impacts.has(o))impacts.set(o,{start:t,side:race.me.x<o.x?1:-1});
            const hit=impacts.get(o),age=min(.55,max(0,t-hit.start)),v=age/.55;
            const kick=sin(PI*v)*hit.side;
            g.position.x+=kick*min(1.42,5.02-hit.side*o.x);
            g.position.z-=1.71*sin(PI*v);
            g.rotation.z=-kick*.47;g.position.y=abs(kick)*.35;
            a[0].visible=v>=1;
          }else{g.rotation.z=0;a[0].visible=true;}
          a[3].position.y=1.87+.073*sin(t*3+o.s);a[3].position.x=.086*sin(t*2.3);
        }else if(o.type==='med'){
          const bob=.103*sin(t*4.7);
          a[2].rotation.set(.69,t*1.66,0);a[2].position.y=1+bob;
          a[3].position.y=1.72+bob;a[4].position.y=1+bob;
          a[1].scale.setScalar(1+.11*sin(t*9));
        }else if(o.type==='pad'||o.type==='ramp')a[a.length-1].scale.setScalar(1+.09*sin(t*9));
      }
      for(const p of pools.values())for(let i=p.used;i<p.items.length;i++)p.items[i].visible=false;
    }
    return {update};
  }
  window.SushiHazards={create};
})();
