(function(){
 'use strict';
 const T=THREE, {sin,cos,PI}=Math;
 function image(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
   const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=2;
   map.wrapS=map.wrapT=T.RepeatWrapping;return map;
 }
 // Conveyor links have rounded tongue-and-groove ends. Only the link
 // material travels. Lighting and the reflected dining room remain stationary.
 function links(c,w,h){
   const g=c.createLinearGradient(0,0,w,0);
   const colors=[[0,'#2c221f'],[.013,'#655851'],[.047,'#b4a391'],[.097,'#807574'],[.145,'#beb6ab'],[.18,'#8a7c71'],[.207,'#827a75'],[.22,'#968981'],[.325,'#aba6a0'],[.377,'#98908a'],[.51,'#777475'],[.59,'#8e8380'],[.66,'#a29a95'],[.79,'#898079'],[.808,'#635b56'],[.87,'#afa198'],[.941,'#948376'],[.986,'#6e615a'],[1,'#342625']];
   for(const [a,col] of colors)g.addColorStop(a,col);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   let n=5231;const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
   for(let i=0;i<41000;i++){
     const x=rnd()*w,y=rnd()*h;c.fillStyle=i%2?'#eddccc14':'#110c0b12';
     c.fillRect(x,y,.3+rnd()*1.6,rnd()*93);
   }
   for(let j=-1;j<8;j++){
     const y=j*128+17;
     for(let [o,col,d] of [[3,'#fff4dcad',3],[-2,'#00000053',4],[0,'#312721',2.8]]){
       c.lineWidth=d;c.strokeStyle=col;c.beginPath();c.moveTo(0,y+o);
       c.bezierCurveTo(85,y+o+84,147,y+o+37,204,y+o+14);
       c.bezierCurveTo(344,y+o+38,683,y+o+38,820,y+o+14);
       c.bezierCurveTo(890,y+o+56,957,y+o+60,w,y+o);c.stroke();
     }
     if(j%2===0)for(const x of [49,975]){
       for(let [f,r,dy] of [['#c4bcb0',6,2],['#3d302b',5,0],['#776b63',3,1]]){
         c.fillStyle=f;c.beginPath();c.arc(x,y+88+dy,r,0,PI*2);c.fill();
       }
     }
   }
   for(let x of [205,819]){
     c.fillStyle='#181716';c.fillRect(x-3,0,6,h);c.fillStyle='#fff2dd';c.fillRect(x+3,0,1.5,h);
   }
   for(let j=0;j<700;j++){
     const x=rnd()*w,y=rnd()*h;c.strokeStyle=j%2?'#fff3d344':'#190a0445';c.lineWidth=rnd();
     c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*13-6,y+rnd()*100);c.stroke();
   }
 }
 function handrail(c,w,h){
   const g=c.createLinearGradient(0,0,w,0);
   ['#221610','#66584d','#c7ae8e','#efd2ac','#faf7f0','#a6927f','#eed7bd','#fff5df','#685854','#262121','#412f29','#b19a83','#c3b3a4','#372f2a'].forEach((v,i)=>g.addColorStop(i/13,v));
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let j=0;j<1500;j++){c.fillStyle=j%2?'#fff8d415':'#2200000e';c.fillRect(Math.random()*w,Math.random()*h,1,Math.random()*h);}
   c.fillStyle='#382b23';c.fillRect(0,0,w,3);c.fillStyle='#ffeacb';c.fillRect(0,3,w,2);
 }
 function strip(route,profile,material,period){
   let pos=[],uv=[],ids=[],n=profile.length;
   for(let j=0;j<=2480;j++){
     const s=j*.5-20,x=route.x(s);
     for(let i=0;i<n;i++){
       let [dx,dy,u]=profile[i],a=n*j+i;
       pos.push(x+dx,dy,-s);uv.push(u,s/period);
       if(j&&i)ids.push(a-n-1,a-n,a,a-n-1,a,a-1);
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);
   const m=new T.Mesh(g,material);m.frustumCulled=false;m.userData.indices=6*(n-1);
   return m;
 }
 function gate(root,route,s,finish){
   const group=new T.Group();root.add(group);group.position.set(route.x(s),0,-s);
   const checker=image(1024,128,c=>{
     for(let j=0;j<4;j++)for(let i=0;i<32;i++){c.fillStyle=(i+j)%2?'#fbeca8':'#23181a';c.fillRect(i*32,j*32,32,32);}
     c.fillStyle='#d9993b';c.fillRect(0,0,1024,5);c.fillRect(0,123,1024,5);
   });
   const line=new T.Mesh(new T.PlaneGeometry(11.3,1.36),new T.MeshBasicMaterial({map:checker}));line.position.y=.009;line.rotation.x=-PI/2;group.add(line);
   if(!finish)return;
   const post=new T.MeshBasicMaterial({color:new T.Color(0x9b2614).convertSRGBToLinear()}),gold=new T.MeshBasicMaterial({color:new T.Color(0xffc269).convertSRGBToLinear()});
   function box(x,y,w,h,d,m){const obj=new T.Mesh(new T.BoxGeometry(w,h,d),m);obj.position.set(x,y,0);group.add(obj);return obj;}
   for(const sign of [-1,1]){box(sign*5.77,3,.46,6,.4,post);for(const y of [.21,4.88,5.2,5.95])box(sign*5.77,y,.49,.12,.45,gold);}
   box(0,5.63,12.8,.38,.50,post);box(0,5.84,13.2,.09,.54,gold);
   const board=image(1024,256,()=>{});
   box(0,5.3,8.15,2,.6,new T.MeshBasicMaterial({map:board}));
   // Redraw the same texture only on the first frame or after a language change.
   let previous;
   return function updateBoard(lang){
     if(previous===lang)return;
     previous=lang;
     const c=board.image.getContext('2d'),w=board.image.width,h=board.image.height;
     c.fillStyle='#861902';c.fillRect(0,0,w,h);c.strokeStyle='#ffd886';c.lineWidth=9;c.strokeRect(6,6,w-12,h-12);
     c.lineWidth=2;c.strokeRect(18,18,w-36,h-36);
     const ja=lang==='ja';
     const font=ja?'"Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif':'Barlow, sans-serif';
     c.textAlign='center';c.fillStyle='#fff3d3';c.font=ja?'800 108px '+font:'800 139px '+font;
     c.fillText(ja?'VIP席 4番卓':'VIP  BOOTH  4',512,157,ja?636:930);
     c.fillStyle='#ffd77c';c.font='800 48px '+(ja?font:'Space, sans-serif');
     c.fillText(ja?'ゴ ー ル':'F  I  N  I  S  H',512,221);
     for(let d of [-1,1])for(let i=0;i<3;i++)for(let k=0;k<4;k++)if((i+k)%2)c.fillRect(512+d*(350+i*34)-17,60+k*34,34,34);
     board.needsUpdate=true;
   };
 }
 // Reduced resolution reflection camera with an oblique clip plane at the belt.
 // The rail, decals and belt itself stay out of the reflection pass.
 function create(scene,route){
   const surface=new T.Group();scene.add(surface);
   const target=new T.WebGLRenderTarget(480,260,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,stencilBuffer:false});
   const virtual=new T.PerspectiveCamera(),matrix=new T.Matrix4(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();
   const map=image(1024,1024,links);
   const uniforms={belt:{value:map},reflection:{value:target.texture},mirror:{value:matrix},flow:{value:0},night:{value:0},refOn:{value:1}};
   const mat=new T.ShaderMaterial({uniforms,
    vertexShader:`
      varying vec2 st;
      varying vec4 reflected;
      varying float dist;
      varying float s;
      uniform mat4 mirror;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        reflected=mirror*world;
        gl_Position=projectionMatrix*viewMatrix*world;
        st=uv;s=-world.z;dist=gl_Position.w;
      }`,
    fragmentShader:`
      uniform sampler2D belt;
      uniform sampler2D reflection;
      uniform float flow;
      uniform float night;
      uniform float refOn;
      varying vec2 st;
      varying vec4 reflected;
      varying float dist;
      varying float s;
      void main(){
        vec3 steel=texture2D(belt,st-vec2(0.,flow)).rgb;
        float ax=abs(st.x-.5);
        vec2 xy=reflected.xy/reflected.w*.5+.5;
        float rough=0.003+ax*.004+0.004*abs(steel.r-.5);
        vec2 dy=vec2(.0015,rough);
        vec3 refl=texture2D(reflection,xy).rgb*.32;
        refl+=(texture2D(reflection,xy+dy).rgb+texture2D(reflection,xy-dy).rgb)*.22;
        refl+=(texture2D(reflection,xy+dy*2.5).rgb+texture2D(reflection,xy-dy*2.5).rgb)*.12;
        refl=sqrt(max(vec3(0.),refl));
        float pool=.55+.45*cos(.34907*s+.3);
        vec3 base=steel*(.67+.20*pool)*mix(vec3(1.05,1.,.98),vec3(.67,.6,.79),night);
        vec3 rgb=base+refOn*(refl-.32)*(.36+.24*steel.r);
        rgb+=vec3(1.,.69,.32)*(.05+.21*pool)*exp(-90.*(ax-.33)*(ax-.33));
        rgb*=1.-.22*smoothstep(.43,.5,ax);
        gl_FragColor=vec4(mix(rgb,vec3(.61,.37,.22),smoothstep(26.,96.,dist)),1.);
      }`
   });
   const pieces=[strip(route,Array.from({length:23},(_,i)=>[(i-11)*11.3/22,0,i/22]),mat,11.3)];
   const rail=new T.MeshBasicMaterial({map:image(128,512,handrail),side:T.DoubleSide});
   for(let d of [-1,1])pieces.push(strip(route,[[5.58,-.62,0],[5.58,.072,.18],[5.62,.15,.29],[5.67,.17,.41],[5.86,.17,.63],[5.93,.116,.8],[5.93,-.62,1]].map(([x,y,u])=>[x*d,y,u]),rail,5.65));
   surface.add(...pieces);gate(surface,route,1.65,false);
   const updateBoard=gate(surface,route,1080,true);
   function reflect(renderer,camera,look,allow){
     uniforms.refOn.value=allow?1:0;
     if(!allow)return;
     virtual.position.copy(camera.position);virtual.position.y*=-1;
     virtual.up.set(0,1,0).applyQuaternion(camera.quaternion);virtual.up.y*=-1;
     virtual.lookAt(look.x,-look.y,look.z);virtual.updateMatrixWorld();
     const pm=virtual.projectionMatrix.copy(camera.projectionMatrix),e=pm.elements;
     plane.setComponents(0,1,0,-.015).applyMatrix4(virtual.matrixWorldInverse);
     clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
     q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
     clip.multiplyScalar(2/clip.dot(q));
     e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
     matrix.multiplyMatrices(pm,virtual.matrixWorldInverse);
     const old=renderer.getRenderTarget();surface.visible=false;renderer.setRenderTarget(target);
     renderer.clear();renderer.render(scene,virtual);renderer.setRenderTarget(old);surface.visible=true;
   }
   return {update(s,time,night,lang='en'){
     updateBoard(lang);
     uniforms.flow.value=(time*.19)%1;uniforms.night.value=night;
     for(const part of pieces)part.geometry.setDrawRange(Math.max(0,Math.floor((s+8)*2))*part.userData.indices,256*part.userData.indices);
   },reflect};
 }
 window.SushiTrack={create};
})();
