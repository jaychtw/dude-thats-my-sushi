(function(){
  'use strict';
  const T=THREE,{sin,cos,PI,max,min,abs}=Math;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  function studio(r){
    const room=new T.Scene(), white=new T.PlaneGeometry(1,1);
    room.background=new T.Color(.26,.19,.13);
    for(let [x,y,z,w,h,power] of [
      [0,8,0,8,13,1.3],[0,-6,0,20,18,.058],[7,2,-1,4,11,2.8],[-6,1,3,3,8,2.4],
      [0,4,8,8,2,1.5],[-2,2,-8,11,3,2.7],[0,-1,-6,12,1,.85],[6,0,6,.6,8,2.6],
      [-4,4,-4,.27,7,5],[1,7,-2,1.5,5,4],[-2,6,1,1,9,4]
    ]){
      const card=new T.Mesh(white,new T.MeshBasicMaterial({color:new T.Color(power,power,power)}));
      card.position.set(x,y,z);card.lookAt(0,0,0);room.add(card);
    }
    const pm=new T.PMREMGenerator(r),map=pm.fromScene(room,0,.1,25);
    pm.dispose();white.dispose();for(let p of room.children)p.material.dispose();
    return map.texture;
  }
  function lightScene(scene,env){
    scene.environment=env;
    const hemi=new T.HemisphereLight(0xffecd4,0xb29683,1.4);
    const sun=new T.DirectionalLight(0xfff1d5,2.32);sun.position.set(-5,6.5,-4);
    const fill=new T.DirectionalLight(0xe5f3ff,1.1);fill.position.set(-6,4,6);
    scene.add(hemi,sun,fill);
    return {hemi,sun,fill};
  }
  function shadowMap(){
    const tx=paintTexture(128,128,c=>{
      let g=c.createRadialGradient(64,64,0,64,64,64);
      for(let [n,a] of [[0,.97],[.38,.94],[.58,.67],[.72,.31],[.88,.11],[1,0]])g.addColorStop(n,'rgba(20,6,2,'+a+')');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    return new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false});
  }
  function effects(scene){
    // Ceramic sparks skip across the steel.
    const capacity=225,verts=new Float32Array(capacity*6),cols=new Float32Array(capacity*6);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(verts,3));g.setAttribute('color',new T.BufferAttribute(cols,3));
    const lines=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    lines.frustumCulled=false;scene.add(lines);
    const pool=Array.from({length:capacity},()=>({life:0}));
    const sparkMap=paintTexture(128,128,c=>{
      let f=c.createRadialGradient(64,64,0,64,64,64);
      for(const [x,color] of [[0,'#fff'],[.075,'#fff9da'],[.17,'#ffffffbc'],[.35,'#ffffff47'],[.7,'#ffffff15'],[1,'#ffffff00']])f.addColorStop(x,color);
      c.fillStyle=f;c.fillRect(0,0,128,128);
    });
    const glows=[-1,1].map(side=>{
      const material=new T.SpriteMaterial({map:sparkMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
      const light=new T.Sprite(material);
      scene.add(light);
      return {side,light};
    });
    let intensity=0;
    let finger=0;
    function spray(r,n,boost=false){
      if(r.y>.24)return;
      let yaw=route.yaw(r.s);
      for(let i=0;i<n;i++){
        const p=pool[finger++%capacity],d=Math.random()>.5?1:-1;
        p.a=along(r.s-.57,r.x+r.radius*.72*d,.085);
        p.life=.09+.28*Math.random();p.start=p.life;
        const u=d*(Math.random()-.25)*(boost?2:6),v=2+Math.random()*8;
        p.v=new T.Vector3(cos(yaw)*u+sin(yaw)*v,Math.random()*(boost?1.5:3),-sin(yaw)*u+cos(yaw)*v);
        p.rgb=boost?[.65,3.1,.12]:[4,Math.random()*1.34+.45,.14];
      }
    }
    return {spray,clear(){intensity=0;pool.forEach(p=>p.life=0);g.setDrawRange(0,0);},update(r,dt){
      const boosted=r.onBoost||r.surge>.05;
      const sliding=clamp((abs(r.lean)-.14)*1.6);
      intensity+=((r.y>.13?0:r.bump>.14?1:boosted?.96:sliding)-intensity)*clamp(dt*18);
      for(const {side,light} of glows){
        light.visible=intensity>.03;
        if(!light.visible)continue;
        const k=(.86+.12*sin(r.s*5.37+side))*intensity;
        light.material.color.setRGB(...(boosted?[.57,1.54,.07]:[2.8,.68,.12]));
        light.material.opacity=k;
        light.scale.set(.92+k*.52,.53+k*.15,1);
        light.position.copy(along(r.s-.74, r.x+r.radius*.77*side,.095));
      }
      if(r.speed>4&&dt>0)spray(r,Math.ceil(dt*(boosted?440:sliding>0?380:65)),boosted);
      let j=0;
      for(let a of pool){
        if(a.life<=0)continue;
        a.life-=dt;
        const p=a.a,v=a.v,f=clamp(a.life/a.start);
        a.v.y-=9*dt;p.addScaledVector(v,dt);
        verts[j]=p.x;verts[j+1]=p.y;verts[j+2]=p.z;
        verts[j+3]=p.x-v.x*.045;verts[j+4]=p.y-v.y*.035;verts[j+5]=p.z-v.z*.045;
        for(let k=0;k<3;k++){cols[j+k]=a.rgb[k]*f;cols[j+3+k]=a.rgb[k]*f*.074;}
        j+=6;
      }
      g.setDrawRange(0,j/3);g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;
    }};
  }
  const route=SushiRoute;
  // One small pool of rising vapor follows the nearest hot-water taps.
  function steam(scene){
    const map=paintTexture(128,128,c=>{
      for(let i=0;i<57;i++){
        const x=64+sin(i*17)*25*cos(i*2),y=64+cos(i*5.3)*23;
        const g=c.createRadialGradient(x,y,0,x,y,23+sin(i)*10);
        g.addColorStop(0,'rgba(255,249,239,.215)');g.addColorStop(1,'rgba(255,248,232,0)');
        c.fillStyle=g;c.fillRect(0,0,128,128);
      }
    });
    const wisps=Array.from({length:16},()=>{
      const p=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      scene.add(p);return p;
    });
    return (s,t)=>{
      let first=Math.floor((s-10)/36);
      wisps.forEach((p,i)=>{
        let tap=10+36*(first+Math.floor(i/8)),d=tap-s;
        p.visible=d>=-.6&&d<32;if(!p.visible)return;
        const age=(t*.81+i/8+.15*Math.cos(tap))%1;
        p.position.copy(along(tap+sin(i*1.82)*.3,-6.8+1.9*age+sin(t*2+i)*age*.41,1.47-.75*sin(age*3.7)+age*1.39));
        p.scale.set(1.3+age*2.8,1.3+age*3.45,1);
        p.material.rotation=t*.61+i*2.7;
        p.material.opacity=.157*sin(PI*age)*clamp((32-d)/13);
      });
    };
  }
  function along(s,x,y){return new T.Vector3(route.x(s)+x,y,-s);}
  function paintTexture(w,h,painter){
    const el=document.createElement('canvas');el.width=w;el.height=h;painter(el.getContext('2d'));
    const texture=new T.CanvasTexture(el);texture.encoding=T.sRGBEncoding;return texture;
  }
  function makeView(renderer){
    const env=studio(renderer),shadow=shadowMap(),quad=new T.PlaneGeometry(1,1);
    const shop=new T.Scene(),lighting=lightScene(shop,env);
    lighting.fill.intensity=1.54;
    const camera=new T.PerspectiveCamera(48,16/9,.34,143),modelCam=new T.PerspectiveCamera(34.67,1,.04,24);
    const selector=Array.from({length:5},(_,i)=>SushiPlates.create(i));
    shop.add(...selector);
    const under=new T.Mesh(quad,shadow);under.rotation.x=-PI/2;under.position.y=-.002;under.scale.set(3.24,3.65,1);shop.add(under);
    const scene=new T.Scene(),lights=lightScene(scene,env);
    scene.fog=new T.Fog(new T.Color(0xb57950).convertSRGBToLinear(),33,110);
    scene.background=new T.Color(0x4b291d).convertSRGBToLinear();
    let restaurant,track,hazards,fx,vapor,loaded=false,hero=-1,smoothedX=0,smoothedY=0;
    const visuals=[];
    function load(){
      if(loaded)return;
      restaurant=SushiRestaurant.create(scene,route);track=SushiTrack.create(scene,route);
      hazards=SushiHazards.create(scene,route);fx=effects(scene);vapor=steam(scene);
      for(let i=0;i<8;i++){
        const holder=new T.Group(),spot=new T.Mesh(quad,shadow.clone());
        spot.rotation.x=-PI/2;spot.position.y=.023;
        scene.add(holder,spot);
        visuals.push({holder,spot,hi:i<5?SushiPlates.create(i):null,lo:SushiPlates.create(i,'low')});
      }
      loaded=true;
    }
    function reset(race){
      load();fx.clear();hero=race.id;smoothedX=smoothedY=0;
      visuals.forEach((v,i)=>{
        v.holder.clear();v.dish=i===hero?v.hi:v.lo;v.holder.add(v.dish);
      });
    }
    // A transparent square viewport per plate keeps a consistent perspective
    // across the carousel, including when a model is partway off screen.
    function preview(id,cx,cy,size,yaw){
      const height=renderer.domElement.height/renderer.getPixelRatio();
      selector.forEach((dish,i)=>dish.visible=id===i);
      selector[id].rotation.y=yaw;
      modelCam.position.set(0,2.45,5.14);modelCam.lookAt(0,.19,0);
      size*=1.30;renderer.setViewport(cx-size/2,height-cy-size/2,size,size);
      renderer.clearDepth();renderer.render(shop,modelCam);
    }
    function draw(race,dt,calm=false,rollout=0,quality=1,lang='en'){
      if(!loaded||hero!==race.id)reset(race);
      const p=race.me,s=p.s+rollout,t=race.time;
      const night=clamp(min((s-686)/44,(906-s)/30));
      const heat=clamp(min((s-330)/38,(554-s)/28));
      lights.sun.color.setRGB(1,.91-heat*.25-night*.26,.76-heat*.26+night*.22);
      lights.fill.color.setRGB(.94-night*.42,.96-night*.2,1);
      lights.hemi.intensity=1.4+.12*cos(s*.349)-night*.3;
      scene.fog.color.setRGB(.36-.24*night,.175-.13*night,.097+.09*night);
      restaurant.update(s,t);track.update(s,t,night,lang);hazards.update(race);vapor(s,t);
      const w=renderer.domElement.width,h=renderer.domElement.height,ratio=w/h;
      const portrait=clamp((1.42-ratio)/.97);
      smoothedX+=(p.x-smoothedX)*(1-Math.exp(-dt*12));
      smoothedY+=(p.y-smoothedY)*(1-Math.exp(-dt*10));
      const kick=calm?0:p.bump*p.bump*.66;
      const rush=calm?0:clamp((p.speed-14.6)/6.85);
      const offset=5.44+portrait*2.12+rush*.32;
      const a=route.yaw(s),turn=route.yaw(s+6)-route.yaw(s-1);
      const follow=smoothedX+(p.x-smoothedX)*portrait*.49;
      const cam=new T.Vector3(route.x(s)+follow*(.78+portrait*.215)+sin(a)*offset,
                      2.32+portrait*.94+smoothedY*.61+kick*sin(t*78),-s+offset*cos(a));
      const look=along(s+5.4,follow*(.5+portrait*.45),.59+smoothedY*.29+portrait*.3);
      camera.position.copy(cam);camera.aspect=ratio;camera.fov=48+portrait*14+rush*5.4;
      camera.updateProjectionMatrix();camera.lookAt(look);
      camera.rotation.z+=calm?0:p.lean*.04+kick*.079*cos(t*75)+turn*.14;
      for(const r of race.racers){
        const {holder,spot,dish}=visuals[r.type],player=!r.i,d=r.s-s;
        holder.visible=spot.visible=player||(d<99&&d>-2.5&&(d>-.5||abs(r.x-p.x)>1.75)&&r.s<1090);
        if(!holder.visible)continue;
        const dist=r.s+(player?rollout:0);
        const jitter=sin(t*28+r.i)*.005*min(1,r.speed/8);
        const bend=clamp((route.yaw(dist+2)-route.yaw(dist-2))*r.speed*r.speed*.004,-.096,.096);
        const lean=r.lean*.115-bend+jitter;
        let lift=0;
        for(const o of race.objects){
          if(o.s-dist>3.4)break;
          if(o.type!=='ramp'||dist-o.s>1.85||abs(o.x-r.x)>o.w+.5)continue;
          lift=.30*clamp((dist-o.s+3.2)/3.2)*clamp((o.s+1.85-dist)/1.85);
        }
        const tilt=r.dy*.017-r.tilt*.39+(r.onBoost?.042:0)+(lift>0&&r.y===0?.078:0);
        holder.position.copy(along(dist,r.x,.019+r.y+lift+max(.0,Math.hypot(tilt,lean)*1.02-.044)));
        holder.rotation.set(tilt,route.yaw(dist)-r.lean*.21+r.roll+sin(t*25)*r.bump*.31-2*PI*r.slip/.66,lean,'YXZ');
        const food=dish.userData.food;
        food.rotation.z=r.wobble;food.position.x=-r.wobble*.39;
        food.rotation.x=-tilt*.64;food.scale.y=1-r.tilt*.7;
        spot.position.copy(along(dist,r.x,.029));
        spot.material.opacity=max(.21,1-r.y*.4);spot.scale.setScalar(3.91+r.y*.4);
      }
      fx.update(p,dt);
      renderer.setViewport(0,0,w/renderer.getPixelRatio(),h/renderer.getPixelRatio());
      track.reflect(renderer,camera,look,quality>.72);
      renderer.render(scene,camera);
    }
    return {load,preview,reset,draw,spray:(...args)=>fx?.spray(...args),camera,scene};
  }
  window.makeView=makeView;
})();
