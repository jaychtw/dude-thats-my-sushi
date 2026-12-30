(function(){
  'use strict';
  const {min,max,abs,PI,sin,cos}=Math, TAU=PI*2;
  const languages=[
    {code:'en',badge:'EN',name:'English'},
    {code:'zh-Hant',badge:'繁',name:'繁體中文'},
    {code:'ja',badge:'日',name:'日本語'}
  ];
  const translate=(lang,en,zh,ja)=>lang==='ja'?ja:lang==='zh-Hant'?zh:en;
  const names=[
    ['SALMON NIGIRI','鮭魚握壽司','サーモン'],
    ['TAMAGO','玉子燒壽司','たまご'],
    ['IKURA GUNKAN','鮭魚卵軍艦','いくら軍艦'],
    ['TEMPURA ROLL','炸蝦壽司卷','えび天巻き'],
    ['TUNA NIGIRI','鮪魚握壽司','まぐろ']
  ];
  const styles=[
    ['RED PLATE   •   ALL-ROUNDER','朱紅盤   •   全能型','赤皿  •  万能タイプ'],
    ['GOLD PLATE   •   AGILE','黃金盤   •   靈活型','金皿  •  小回りタイプ'],
    ['JADE PLATE   •   BOOST','翡翠盤   •   衝刺型','翡翠皿  •  ブーストタイプ'],
    ['IVORY PLATE   •   HEAVY','象牙盤   •   重量型','白皿  •  重量タイプ'],
    ['INDIGO PLATE   •   SPEED','靛藍盤   •   速度型','藍皿  •  スピードタイプ']
  ];
  const zones=[
    ['IZAKAYA','居酒屋','居酒屋'],['TEA ROOM','茶室','茶室'],
    ['HOT KITCHEN','熱炒廚房','厨房'],['SUSHI EXPRESS','壽司特快車','寿司特急'],
    ['NIGHT TERRACE','星空露台','夜景テラス'],['VIP BOOTH 4','VIP 4 號桌','VIP席 4番卓']
  ];
  const stats=[['SPEED','BALANCE','WEIGHT','WASABI'],['速度','平衡','重量','山葵'],['スピード','安定性','重さ','わさび']];
  const languageTools=languages.map(({code,name})=>['lang-'+code,name]);
  const tint=['#db2914','#e89e22','#348463','#ffe3bd','#4c629d'];
  const bars=[[15,15,14,14],[12,20,13,10],[12,11,10,20],[10,17,20,15],[20,12,9,12]];
  const indices=[0,1,2,3,4];
  const cream='#fff0c9',gold='#ffcf75',dark='#351409',white='#fffbef',green='#bdff7d',dim='#eac294';
  const num=x=>String(x).padStart(2,'0');
  function clock(t){return num(Math.floor(t/60))+':'+num(Math.floor(t%60));}
  function makeUI(canvas,art,logo){
    const c=canvas.getContext('2d'),wood=[];
    let W,H,scale,S,P,buttons,models,px;
    const msg=(en,zh,ja)=>translate(S.lang,en,zh,ja);
    const muteLabel=()=>S.muted?msg('Sound on','開啟音效','音をオンにする'):msg('Mute','靜音','音をオフにする');
    function grad(y,h,colors){
      let g=c.createLinearGradient(0,y,0,y+h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function draw(col,line){
      if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke();}else{c.fillStyle=col;c.fill();}
    }
    function box(x,y,w,h,col,r=0,b=0){
      c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);draw(col,b);
    }
    function arc(x,y,r,col,b=0,a=0,e=TAU){
      c.beginPath();c.arc(x,y,r,a,e);draw(col,b);
    }
    function poly(points,col,b=0,close=false){
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();draw(col,b);
    }
    function local(x,y,size,f){c.save();c.translate(x,y);c.scale(size,size);f();c.restore();}
    function word(str,x,y,size,col=cream,align='center',width=1e4,face='Barlow',stroke=0,slant=0){
      c.save();c.translate(x,y);c.transform(1,0,-slant,1,0,0);
      const fonts=S.lang==='ja'?'"Hiragino Sans", "Yu Gothic", Meiryo, "Noto Sans JP", "Noto Sans CJK JP"':'"PingFang TC", "Noto Sans TC", "Microsoft JhengHei"';
      c.font='800 '+size+'px '+face+', '+fonts+', sans-serif';
      c.textAlign=align;c.textBaseline='middle';
      if(stroke){c.strokeStyle='#361507';c.lineWidth=stroke;c.strokeText(String(str),0,0,width);}
      c.fillStyle=col;c.fillText(String(str),0,0,width);c.restore();
    }
    function shadow(col='rgba(22,5,0,.64)',blur=8,y=5){c.shadowColor=col;c.shadowBlur=blur*px;c.shadowOffsetY=y*px;}
    function stop(){c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0;}
    function button(id,x,y,w,h,label){
      buttons.push({id,x:x*scale,y:y*scale,w:w*scale,h:h*scale,label});
    }
    function plank(x,y,w,h,light=0,pins=true){
      if(!wood[light]){
        const cv=document.createElement('canvas');cv.width=800;cv.height=600;const p=cv.getContext('2d');
        let seed=7;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const g=p.createLinearGradient(0,0,75,600);
        [['#80432a','#562919','#422016','#361407'],['#fff3cb','#e9b575','#dfa066','#f1bb7b'],['#a86236','#804024','#672f18','#854020']][light].forEach((color,i)=>g.addColorStop(i/3,color));
        p.fillStyle=g;p.fillRect(0,0,800,600);
        for(let i=0;i<1700;i++){
          const y=rand()*600,x=rand()*1110-320;
          p.strokeStyle=rand()<.68?'#310e011c':'#ffda9617';p.lineWidth=rand()*2.3+.25;
          p.beginPath();p.moveTo(x,y);p.bezierCurveTo(x+200,y+rand()*12,x+270,y-6,x+rand()*600,y);p.stroke();
        }
        for(let i=0;i<23000;i++){p.fillStyle=i%2?'#00000012':'#ffcc9916';p.fillRect(rand()*800,rand()*600,2*rand(),1.5);}
        wood[light]=cv;
      }
      c.save();shadow();box(x-1,y+2,w+2,h+4,'#351306',15);stop();
      box(x,y,w,h,grad(y,h,['#ffe0a3','#905029','#682d13','#c6894b']),14);
      c.save();box(x+3,y+3,w-6,h-6,dark,12);c.clip();c.drawImage(wood[light],x,y,w,h);c.restore();
      box(x+6,y+6,w-12,h-12,light===1?'#863817':'#e6a858',9,1.7);
      box(x+9,y+9,w-18,h-18,light===1?'#ae592c':'#b06937',7,.75);
      if(pins)for(let a of [x+16,x+w-16])for(let b of [y+16,y+h-16]){
        arc(a,b+1,5,'#301107');arc(a,b,4.4,grad(b-4,8,['#ffefa8','#cb8e42','#77401c']));arc(a-1,b-1,1.3,cream);
      }
      c.restore();
    }
    function rope(x,y,length=y){
      local(x,y,1,()=>{
        arc(0,4,10,'#d79a4f');arc(0,4,8,'#230d03');box(-5,-length-3,10,length+6,'#552918',3);
        for(let j=-length-5;j<4;j+=7){
          poly([[-3,j+4],[3,j]],'#ab6539',5);poly([[-4,j+4],[2,j]],'#ffce82',2);
        }
        for(let i=0;i<4;i++)box(-7,-12-i*4,14,4,grad(-12-i*4,4,['#ffe4a2','#91512d']),2);
      });
    }
    function arrow(x,y,h,dir,hot=false){
      local(x,y,h/50,()=>{
        c.scale(dir,1);const pts=[[-9,-19],[9,0],[-9,19]];
        shadow(hot?'#ffb529':'#240b00',hot?20:7,3);poly(pts,'#411307',22);stop();poly(pts,'#c26321',17);poly(pts,hot?white:grad(-21,42,['#fffbe1','#ffdc73','#ff9f27']),12);
      });
    }
    function tool(id,x,y,size,name){
      const hot=S.hover===id;
      button(id,x-size*.53,y-size*.53,size*1.06,size*1.06,name);
      local(x,y,size/50,()=>{
        shadow('#1b060080',6,3);arc(0,0,24,hot?'#a3351d':'#321609ed');stop();
        arc(0,0,23,hot?white:'#e4b46e',1.65);arc(0,0,20,'#995127',1);
        if(id.startsWith('lang-')){
          const {code,badge}=languages.find(l=>'lang-'+l.code===id);
          const selected=code===S.lang;
          if(selected){arc(0,0,20,grad(-20,40,['#fff1be','#ffb43b']));arc(0,0,24,cream,2);}
          word(badge,0,0,code==='en'?23:21,selected?dark:cream);
          return;
        }
        switch(id){
          case 'mute':
            poly([[-12,-4],[-7,-4],[0,-10],[0,10],[-7,4],[-12,4]],cream);
            if(S.muted){poly([[5,-4],[13,4]],cream,2.4);poly([[5,4],[13,-4]],cream,2.4);}
            else{arc(-1,0,8,cream,2.5,-.87,.87);arc(-1,0,13,cream,2.5,-.8,.8);}break;
          case 'full':
            for(let i=0;i<4;i++){poly([[-11,-5],[-11,-11],[-5,-11]],cream,3);c.rotate(PI/2);}break;
          case 'help':word('?',0,-1,31,cream);break;
          case 'pause':box(-8,-10,6,20,cream,1.4);box(2,-10,6,20,cream,1.4);break;
          case 'back':poly([[-8,-8],[8,8]],cream,3);poly([[-8,8],[8,-8]],cream,3);break;
        }
      });
    }
    function action(id,x,y,w,h,label,main=true){
      const lit=S.hover===id;
      button(id,x,y,w,h,label);
      local(x,y-(lit?2:0),1,()=>{
        if(main)shadow(lit?'#ffab1a':'#ff8817bb',lit?24:13,0);else shadow();
        box(-1,3,w+2,h+2,dark,16);stop();
        box(0,0,w,h,grad(0,h,['#fff7d0','#ffb33c','#95511b','#ffe48e']),15);
        box(3,3,w-6,h-6,'#672006',12);
        box(5,5,w-10,h-10,grad(0,h,main?(lit?['#ff871a','#e83308','#b61100']:['#f84d21','#c42309','#8d1005']):['#975433','#532918','#42150c']),10);
        box(7,7,w-14,h-14,'#ffd680',9,1.5);
        for(let j of [1,-1]){
          c.save();c.translate(j===1?10:w-10,h-10);c.scale(j,1);
          for(let i=1;i<=5;i++)arc(0,0,i*h*.084,'#ffda896e',1.5,PI*1.5,PI*2);
          c.restore();
        }
        shadow('#3a0c00b0',3,2);word(label,w*.5-(main?h*.17:0),h*.48,h*(main?.55:.48),cream,'center',w-h*(main?1.29:.67),'Barlow',1.3,.05);stop();
        if(main)for(let i of [-1,1])poly([[w-h*.47+i*h*.068,h*.364],[w-h*.359+i*h*.068,h*.5],[w-h*.47+i*h*.068,h*.636]],cream,h*.06);
      });
    }
    function segments(x,y,w,h,n,total=20,col=0){
      box(x-4,y-4,w+8,h+8,'#251007',h*.45);box(x-4,y-4,w+8,h+8,'#dfad69',h*.45,1.4);
      const d=w/total;
      const g=grad(y,h,[['#eeffa1','#b5ed4d','#83be2d','#599921'],['#ffbd98','#ff6846','#ce2412'],['#fff0a0','#ffbf4f','#d77510']][col]);
      for(let j=0;j<total;j++)box(x+j*d+.8,y,d-1.7,h,j<n?g:'#fff3ba1c',1.3);
    }
    function emblem(i,x,y){
      local(x,y,1,()=>{
        if(i===0){
          arc(0,0,12,gold,2.8,-2.3,2.28);for(let j of [-1,0,1])poly([[-19,j*5],[-6,j*5]],gold,2.6);
          poly([[0,0],[6,-6]],cream,3);arc(0,0,2.9,cream);
        }else if(i===1){
          poly([[-12,9],[12,9],[8,12],[-8,12]],gold);poly([[0,8],[0,-12]],gold,2.6);
          poly([[-13,-6],[13,-10]],gold,2.3);
          for(let j of [-1,1]){
            const z=j*-2;poly([[j*10-5,z+3],[j*10,z-8],[j*10+5,z+3]],gold,1.7,true);arc(j*10,z+3,5.5,gold,0,0,PI);
          }
        }else if(i===2){
          arc(0,-8,5,gold,3);
          poly([[-9,-5],[9,-5],[14,11],[-14,11]],gold);word('KG',0,3,12,dark);
        }else{
          poly([[-13,12],[-7,-2],[3,-9],[9,-3],[4,7]],'#c3ee6a');
          for(let a=0;a<3;a++)poly([[0-a*4,-6+a*4],[6-a*4,1+a*4]],'#64852f',2);
          poly([[5,-8],[6,-16],[11,-11],[17,-11],[10,-4]],'#aeef65');
        }
      });
    }
    function card(x,y,k){
      const id=S.id;
      local(x,y,k,()=>{
        plank(0,0,326,332,0,false);
        for(let d of [1,-1])for(let e of [1,-1]){
          c.save();c.translate(d>0?2:324,e>0?2:330);c.scale(d,e);
          poly([[0,9],[8,1],[35,1],[31,7],[21,9],[11,18],[7,30],[1,34]],grad(0,32,['#ffdf86','#a86c31','#f9cd76']));arc(9,9,3.5,'#6e3516');arc(8,8,2,'#ffea91');c.restore();
        }
        shadow('#1a0700',4,3);word(msg(...names[id]),163,43,40,cream,'center',272);stop();
        const ribbon=[[27,80],[36,65],[290,65],[299,80],[290,95],[36,95]];
        poly(ribbon,['#a0240c','#8c4e11','#285139','#824015','#243e6b'][id]);poly(ribbon,'#efb367',1.4,true);
        word(msg(...styles[id]),163,80,18.8,cream,'center',245,'Space');
        const labels=msg(...stats);
        for(let i=0;i<4;i++){
          const y=121+51*i;
          emblem(i,42,y+8);
          word(labels[i],68,y,18,cream,'left',211,'Space');segments(71,y+12,220,12,bars[id][i]);
        }
      });
      rope(x+58*k,y+4*k);rope(x+268*k,y+4*k);
    }
    function picker(){
      const w=W,h=H;
      const k=P?min(w/495,h/942):min(w/1330,h/758);
      const tools=[['help',msg('How to play','玩法說明','遊び方')],...languageTools,['mute',muteLabel()]];
      if(S.canFull)tools.push(['full',msg('Full screen','全螢幕','全画面表示')]);
      const cardK=P?min(w/623,h/1205):k;
      const cx=P?w*.5:w-35*k-163*cardK,cy=P?h*.262:91*k;
      const lw=P?min(w*.78,h*.353):min(464*k,w*.35),lx=P?(w-lw)/2:26*k,ly=P?59:17*k;
      if(!P)card(cx-163*cardK,cy,cardK);
      c.save();shadow('#200900c9',13,8);c.drawImage(logo,lx,ly,lw,lw*.5);c.restore();
      if(!P){
        const sy=ly+lw*.5+17*k,bw=413*k,bx=lx+(lw-bw)*.5;
        plank(bx,sy,bw,76*k,2,false);
        word(msg('SELECT YOUR PLATE','選擇你的壽司','お皿を選ぼう'),bx+bw*.5,sy+36*k,42*k,cream,'center',bw-68*k,'Barlow',3*k);
        for(let d of [-1,1])local(bx+bw*.5+d*(bw*.5-20*k),sy+38*k,k,()=>poly([[0,7],[5,0],[0,-7],[-5,0]],gold));
      }else{
        const y=ly+lw*.5+24;
        word(msg('SELECT YOUR PLATE','選擇你的壽司','お皿を選ぼう'),w*.5,y,29,cream,'center',w*.9,'Barlow',5);
        compactCard(w*.5,min(h*.555,y+36+109*k),k);
      }
      const toolSize=P?43:max(48*k,50),gap=toolSize*1.2;
      tools.forEach(([id,name],i)=>tool(id,P?w*.5+(i-(tools.length-1)/2)*gap:w-34*k-toolSize*.5-gap*(tools.length-1-i),P?30:42*k,toolSize,name));
      const centerY=h*(P?.728:.747),plateSize=P?min(w*.735,h*.385):min(w*.33,h*.596);
      const spacing=P?w*.62:min(w*.359,h*.675);
      const idx=indices.indexOf(S.id),move=(S.slide||0)/.28;
      const shift=(S.dir||0)*move*move;
      const list=[];
      for(let j=-2;j<=2;j++){
        let q=j+shift;if(abs(q)>2.1)continue;
        const id=indices[(idx+j+5)%5],x=w*.5+q*spacing;
        const emphasis=Math.cos(min(1,abs(q))*PI*.5)**2;
        const size=plateSize*(.665+.335*emphasis),y=centerY+(1-emphasis)*h*.004;
        if(x+size*.55<0||x-size*.55>w)continue;
        list.push({z:emphasis,data:[id,x*scale,y*scale,size*scale,j===0?S.turn+(S.calm?0:.18*sin(S.t*.89)):.04]});
        if(abs(j)===1&&!P)button('plate'+id,x-size*.46,y-size*.27,size*.92,size*.53,msg(...names[id]));
      }
      models=list.sort((a,b)=>a.z-b.z).map(o=>o.data);
      for(let d of [-1,1]){
        const id=d===-1?'prev':'next',x=w*.5+d*(P?w*.409:plateSize*.604),y=centerY-h*.019;
        const s=P?37:53*k;arrow(x,y,s,d,S.hover===id);button(id,x-s*.68,y-s*.86,s*1.36,s*1.72,d===-1?msg('Previous plate','上一盤','前のお皿'):msg('Next plate','下一盤','次のお皿'));
      }
      const by=P?h-92*k:h-104*k;
      action('race',P?w*.5-161*k:w-360*k,by,322*k,77*k,msg('ROLL OUT!','出發！','スタート！'));
      if(!P){
        local(33*k,h-80*k,k,()=>{
          plank(0,0,297,54,0,false);
          for(let d of [-1,1]){
            const x=59+18*d;box(x-15,13,30,28,'#ffdb95',5);poly([[x-d*3,21],[x+d*3,27],[x-d*3,33]],dark,3.6);
          }
          word(msg('CHANGE PLATE','切換壽司','お皿を切り替え'),178,26,24,cream,'center',174);
        });
        if(S.best)word(msg('BEST  ','最高分  ','ベスト  ')+S.best,177*k,h-99*k,21*k,cream,'center',200*k,'Space',3);
      }
      const step=P?42:44*k;
      for(let i=0;i<5;i++){
        const id=indices[i],active=id===S.id,x=w*.5+(i-2)*step,y=P?(by+centerY+plateSize*.218)*.5:h-46*k;
        const r=(active?.31:.215)*step;
        arc(x,y,r+2,dark);arc(x,y,r,tint[id]);arc(x,y,r,active?cream:'#e8c092',active?3.5:1.7);
        if(active)arc(x,y,r+5,gold,1.4);
        if(!buttons.some(b=>b.id==='plate'+id))button('plate'+id,x-step*.5,y-step*.5,step,step,msg(...names[id]));
        else button('dot'+id,x-step*.5,y-step*.5,step,step,msg(...names[id]));
      }
    }
    function compactCard(x,y,k){
      local(x,y,k,()=>{
        plank(-201,-107,402,214,0,false);
        word(msg(...names[S.id]),0,-72,38,cream,'center',330);
        word(msg(...styles[S.id]),0,-40,18,gold,'center',334,'Space');
        for(let i=0;i<4;i++){
          const dx=(i%2)*186-170,dy=Math.floor(i/2)*54-3;
          word(msg(...stats)[i],dx,dy,17.5,cream,'left',150,'Space');
          segments(dx,dy+13,152,13,bars[S.id][i]);
        }
      });
    }
    function rank(place,x,y,k){
      local(x,y,k,()=>{
        plank(0,0,237,104,1,false);
        const f=grad(9,86,['#fffef3','#fffae0','#ffda8c']);
        shadow('#5d240580',3,3);
        if(S.lang==='ja'){
          word(place,65,46,108,f,'center',72,'Barlow',6,.11);word('位',123,55,38,dark);word('/8',181,60,54,dark);
        }else if(S.lang==='zh-Hant'){
          word('第',37,58,29,dark);word(place,101,46,102,f,'center',65,'Barlow',6,.09);word('名',155,57,28,dark);word('/8',194,60,39,dark);
        }else{
          word(place,67,46,108,f,'center',72,'Barlow',6,.11);
          word(['','st','nd','rd'][place]||'th',125,29,42,cream,'center',52,'Barlow',5,.08);
          word('/8',166,61,69,white,'center',83,'Barlow',6,.08);
        }
        stop();
        for(let a of [24,213]){arc(a,10,7,dark);poly([[a,8],[a,-60]],dark,8);poly([[a-1,8],[a-1,-60]],'#cfac70',4);}
      });
    }
    function progress(x,y,k){
      const r=S.race,p=r.me;
      local(x,y,k,()=>{
        box(0,0,232,26,'#35180d',13);box(2,2,228,22,'#dca05c',11,2);
        box(7,7,max(7,210*p.s/1080),12,grad(7,12,['#ffe495','#ff8831']),7);
        for(let i=1;i<6;i++)poly([[7+35*i,9],[7+35*i,17]],'#ffebbe7a',2);
        const q=7+210*p.s/1080;
        arc(q,13,7,'#fff5bf');arc(q,13,4,'#fc4a0e');
        arc(223,12,20,dark);arc(223,12,17,grad(-4,34,['#fff9c1','#ffc05b','#cc7330']));
        word('VIP',223,12,16,dark);
      });
    }
    function order(x,y,k){
      const r=S.race,f=r.me.integrity,s=Math.ceil(max(0,90-r.time));
      local(x,y,k,()=>{
        shadow();box(0,0,262,107,grad(0,105,['#ffda9c','#90441c','#ebbb7b']),13);stop();
        box(4,4,254,99,'#211c17',11);box(7,7,248,93,'#b28752',8,1.3);
        word(msg('ORDER #4','訂單 #4','注文 4番'),18,30,23,cream,'left',129,'Space');
        word(clock(s),242,28,33,s<=10?'#ff6e42':gold,'right',104,'Space');
        segments(21,55,220,17,Math.ceil(f*.2),20,f>45?0:f>25?2:1);
        word(msg('FRESHNESS  ','新鮮度  ','鮮度  ')+f+'%',131,88,17.5,f>45?green:cream,'center',201,'Space');
      });
    }
    function speed(x,y,k){
      const p=S.race.me,fast=p.onBoost||p.surge>0;
      const speed=Math.round(3.6*p.speed),a=PI*.8,b=PI*2.2;
      local(x,y,k,()=>{
        shadow();arc(0,0,94,grad(-90,182,['#ffedb0','#ac6535','#f8cb7d']));stop();
        arc(0,0,90,'#30170b');arc(0,0,86,grad(-86,172,['#fff7eb','#b58a58','#ffefcf']));arc(0,0,82,grad(-79,158,['#403933','#211f1c','#14110f']));
        arc(0,0,63,'#c3a279',1.35);
        c.lineCap='butt';arc(0,0,72,'#816951',10,a,b);arc(0,0,72,'#e97531',10,b-.8,b);
        if(speed>0)arc(0,0,72,fast?green:cream,10,a,a+(b-a)*min(1,speed/100));
        for(let i=0;i<=40;i++){let u=a+i*(b-a)/40;
          poly([[cos(u)*68,sin(u)*68],[cos(u)*(i%5?72:78),sin(u)*(i%5?72:78)]],i%5?dark:cream,1.6);}
        c.lineCap='round';
        word(speed,0,-10,68,fast?green:white,'center',102,'Barlow',2,.07);word('KM/H',0,34,18,cream,'center',85,'Space');
        const u=PI*.87,v=PI*1.56;
        arc(0,0,108,'#29170b',22,u,v);arc(0,0,108,'#f5dbab',17,u,v);arc(0,0,108,'#213527',14,u,v);
        if(p.fuel>.002){shadow('#abef36',10,0);arc(0,0,108,green,11,u,u+(v-u)*p.fuel);stop();}
        const chars=msg('WASABI BOOST','山 葵 加 速','わさびブースト').split('');
        chars.forEach((ch,i)=>{
          const b=PI*1.205+(i-(chars.length-1)/2)*msg(.117,.208,.166);
          local(cos(b)*131,sin(b)*131,1,()=>{c.rotate(b+PI/2);word(ch,0,0,S.lang==='en'?18:19,green,'center',25,'Space',4);});
        });
      });
    }
    function balance(x,y,k){
      const p=S.race.me,bal=Math.round(p.balance);
      local(x,y,k,()=>{
        const a=PI*1.32,b=PI*1.68;
        shadow();arc(0,0,170,'#391807',46,a,b);stop();
        arc(0,0,170,cream,39,a,b);arc(0,0,170,'#2b221f',32,a,b);
        c.lineCap='butt';
        for(let i=0;i<30;i++){
          const u=a+(b-a)*i/30;
          arc(0,0,170,i<bal*.30?(i<9?'#f05127':i<18?'#ffae3a':'#b1ee56'):'#66564a',25,u,u+(b-a)/30-.004);
        }
        c.lineCap='round';
        const u=a+(b-a)*p.balance/100;
        const x=cos(u)*169,y=sin(u)*169;
        arc(x,y,10,dark);arc(x,y,7,white);
        box(-107,-225,214,36,'#2b140cdd',12);box(-107,-225,214,36,'#f6c67f',12,1.4);
        word(msg('TOPPING BALANCE  ','配料平衡  ','ネタの安定度  ')+bal+'%',0,-208,18,cream,'center',197,'Space');
      });
    }
    function touchKey(id,x,y,r,label){
      button(id,x-r,y-r,r*2,r*2,label);
      const hot=S.held[id],boost=id==='boost';
      local(x,y,r/42,()=>{
        arc(0,0,41,hot?'#ffc95bee':boost?'#31530eea':'#201008bd');
        arc(0,0,39,boost?green:'#ffe3ab',2);
        const col=hot?dark:boost?green:cream;
        if(id==='jump'||id==='brake'||boost){
          if(boost){
            for(let j of [-1,1])poly([[-16,-j*5+3],[0,-j*5-8],[16,-j*5+3]],col,4.5);
          }else if(id==='jump'){
            poly([[-13,-2],[0,-15],[13,-2]],col,4.5);poly([[0,-14],[0,5]],col,4);
          }else{poly([[-13,-4],[0,7],[13,-4]],col,4);poly([[-14,-13],[14,-13]],col,4);}
          word(label,0,20,15,col,'center',58,'Space');
        }else{
          c.scale(id==='left'?-1:1,1);poly([[-7,-14],[8,0],[-7,14]],col,6);
        }
      });
    }
    function raceHUD(){
      const race=S.race,p=race.me;
      const v=c.createRadialGradient(W/2,H*.56,H*.25,W/2,H*.48,Math.hypot(W,H)*.55);
      v.addColorStop(0,'#12040000');v.addColorStop(.68,'#29080019');v.addColorStop(1,'#140200ac');box(0,0,W,H,v);
      if(!S.calm&&(p.onBoost||p.surge>0)){
        c.save();c.translate(W/2,H*.4);
        for(let i=0;i<42;i++){
          const a=i*2.4,r=.33+.39*((race.time*2.6+i*.65)%1),x=cos(a)*W,y=sin(a)*H;
          poly([[r*x,r*y],[(r+.15)*x,(r+.15)*y]],i%2?'#fbffb844':'#fffffe5a',1+(i%3));
        }c.restore();
      }
      if(p.bump>.08&&!S.calm){
        c.globalAlpha=p.bump;box(0,0,W,H,'#ff460d6b');c.globalAlpha=1;
      }
      const k=P?min(.75,W/612):min(W/1390,H/780);
      const pad=P?14:32*k,top=P?20:31*k;
      rank(race.place,pad,top,k);progress(pad+2,top+115*k,k);
      order(W-pad-262*k,top,k);
      const ps=P?52:max(53,55*k);
      if(S.mode!=='rollout')tool('pause',P?W*.481:W-pad-262*k-ps*.73,top+(P?25:ps*.52),ps,msg('Pause','暫停','一時停止'));
      const g=P?.57:k*(S.touch?.74:.97);
      const low=S.touch?H-(P?143:153):H-28;
      speed(W-23-97*g,low-90*g,g);
      balance(22+119*g,low+101*g,g);
      if(S.touch&&S.mode!=='rollout'){
        const a=P?43:56,b=P?37:50;
        touchKey('left',a+14,H-a-21,a,msg('Left','左','左'));
        touchKey('right',3*a+24,H-a-21,a,msg('Right','右','右'));
        touchKey('boost',W-a-14,H-a-20,a,msg('BOOST','衝刺','ブースト'));
        touchKey('jump',W-3*a-20,H-a-21,a,msg('JUMP','跳躍','ジャンプ'));
        touchKey('brake',P?W*.5:W-5*a-26,H-a-21,b,msg('BRAKE','煞車','ブレーキ'));
      }
      if(S.mode==='countdown'||race.time<.65){
        const s=S.mode==='countdown'?Math.ceil(S.count):msg('GO!','衝！','出発！');
        const f=S.calm?1:1+.23*(1-(S.count%1))**3;
        local(W*.5,H*.345,f*min(1,W/830+.24),()=>{
          shadow('#7c1e00',17,7);
          word(s,0,0,158,grad(-63,130,['#fffde5','#ffe196','#fe8708']),'center',350,'Barlow',14,.11);stop();
        });
      }else{
        const notice=S.note&&race.time<S.note.until?S.note:p.draft?{value:msg('DRAFTING','跟車回充','わさび補充中'),color:green}:null;
        if(notice){
          const y=P?H*.245:H*.205;
          word(notice.value,W/2,y,P?30:40,notice.color||cream,'center',min(W*.66,567),'Barlow',6,.09);
        }
      }
      if(!S.touch&&S.mode==='countdown'){
        const label=msg('← →  STEER      ↑  JUMP      ↓  BRAKE      SPACE  BOOST','← → 轉向       ↑ 跳躍       ↓ 煞車       空白鍵 衝刺','← → 移動　 ↑ ジャンプ　 ↓ ブレーキ　 SPACE ブースト');
        const w=min(W*.56,540);box(W*.5-w/2,H-63,w,43,'#271307db',13);word(label,W*.5,H-43,20,cream,'center',w-24,'Space');
      }
      if(S.mode==='rollout')word(race.result.outcome==='served'?msg('SERVED!','上菜！','お待ちどうさま！'):race.result.outcome==='late'?msg('TIME OUT','送餐超時','時間切れ！'):msg('SPOILED!','不新鮮了！','鮮度切れ！'),W/2,H*.36,96,gold,'center',W*.77,'Barlow',9,.08);
    }
    function help(){
      box(0,0,W,H,'#140604bc');
      const k=min((H-42)/693,(W-30)/608,1.3),x=W*.5-304*k,y=H*.5-346*k;
      local(x,y,k,()=>{
        plank(0,0,608,693);
        word(msg('HOW TO PLAY','玩法說明','遊び方'),304,53,51,cream,'center',442,'Barlow',3);
        word(msg('Get to VIP Booth 4 in 90 seconds. Serve it fresh!','在 90 秒內將新鮮壽司送到 VIP 4 號桌！','90秒以内に新鮮なままVIP席の4番卓へ！'),304,100,24,gold,'center',543,'Space');
        box(33,133,542,124,'#220e08a6',10);box(33,133,542,124,'#c78c45',10,1.1);
        word(msg('The belt moves for you.','輸送帶會自動前進。','レーンは自動で進むよ。'),304,155,22,cream,'center',513,'Space');
        const keys=['←  →','↑','↓','SPACE'];
        for(let i=0;i<4;i++){
          const x=109+i*130;
          box(x-48,178,96,33,cream,5);
          // Draw touch arrows directly. Some Japanese fonts lack the triangle glyphs.
          if(S.touch&&i===0){
            for(const d of [-1,1])poly([[x+d*9,185],[x+d*23,194],[x+d*9,203]],dark);
          }else if(S.touch&&i<3){
            const d=i===1?-1:1;
            poly([[x-10,194-d*8],[x,194+d*9],[x+10,194-d*8]],dark);
          }else word(S.touch?msg('BOOST','衝刺','ブースト'):keys[i],x,194,22,dark,'center',92,'Space');
          word(msg(['STEER','JUMP','BRAKE','BOOST'],['轉向','跳躍','煞車','衝刺'],['左右移動','ジャンプ','ブレーキ','ブースト'])[i],x,232,21,cream,'center',120);
        }
        const rows=msg([
          ['WASABI','Green arrows boost you. Draft behind a plate to refill.'],
          ['GINGER','Pink ginger restores freshness and balance.'],
          ['CHOPSTICKS','Steer clear of red circles or brake until the tips lift.'],
          ['TEA & SOY','Jump cups and slippery spills. Orange ramps launch you.'],
          ['BALANCE','Steer smoothly. A wobbling topping reduces grip.']
        ],[
          ['山葵','綠色箭頭能加速，緊跟前車可加快回充。'],
          ['薑片','粉紅薑片可恢復新鮮度與平衡。'],
          ['筷子','閃開紅色圓圈，或煞車等筷子抬起。'],
          ['茶與醬油','跳過茶杯、醬油漬，利用橘色跳台飛躍。'],
          ['平衡','平順轉向。配料搖晃會影響操控。']
        ],[
          ['わさび','緑の矢印で加速。前の皿にぴったりついてわさび補充！'],
          ['ガリ','ピンクのガリで鮮度とバランスが回復。'],
          ['お箸','赤い丸をよけるか、箸が上がるまでブレーキ。'],
          ['お茶としょうゆ','湯のみとしょうゆを飛び越え、オレンジの台で大ジャンプ！'],
          ['バランス','ネタが揺れると滑りやすいよ。急ハンドルに注意！']
        ]);
        rows.forEach(([name,detail],i)=>{
          const y=286+i*61;
          word(name,45,y,22,[green,'#ffbdba','#ffa476','#ffce77','#ffdfac'][i],'left',510);
          word(detail,45,y+24,20,white,'left',521,'Space');
        });
        word(msg('Place, freshness and time left all count.','名次、新鮮度與剩餘時間都會影響得分。','順位・鮮度・残り時間でスコアが決まるよ。'),304,581,20,gold,'center',528,'Space');
      });
      tool('back',x+559*k,y+48*k,46*k,msg('Close','關閉','閉じる'));
      action('choose',x+157*k,y+606*k,294*k,62*k,msg('PICK A PLATE','選擇壽司','お皿を選ぶ'));
    }
    function modal(){
      const pause=S.mode==='pause',r=S.race.result,won=r?.outcome==='served';
      box(0,0,W,H,'#150704ab');
      const h=pause?480:582,k=min(1.17,(W-36)/556,(H-46)/h),x=W*.5-278*k,y=H*.5-h*.5*k;
      local(x,y,k,()=>{
        plank(0,0,556,h);
        rope(55,6,y/k+6);rope(501,6,y/k+6);
        if(pause){
          word(msg('PAUSED','暫停','一時停止'),278,68,64,cream,'center',455,'Barlow',5);
          word(msg(...zones[S.race.zone])+'   /   '+clock(max(0,90-Math.floor(S.race.time))),278,124,23,gold,'center',442,'Space');
        }else{
          const label=won?r.place===1?msg('FIRST TO THE TABLE!','搶先上桌！','一番乗り！'):msg('ORDER SERVED!','上菜成功！','お届け成功！'):r.outcome==='late'?msg('TOO LATE!','超時！','時間切れ！'):msg('OUT OF FRESHNESS','壽司不新鮮了','鮮度切れ！');
          word(label,278,63,57,cream,'center',456,'Barlow',4,.06);
          word(msg(...names[S.id])+'   /   '+msg('ORDER 04','訂單 04','注文 4番'),278,108,20,gold,'center',480,'Space');
          box(34,144,488,102,'#31150ebd',12);
          const labels=msg(['PLACE','FRESHNESS','TIME'],['名次','新鮮度','時間'],['順位','鮮度','タイム']);
          for(let i=0;i<3;i++){
            const x=117+i*159;
            word(labels[i],x,170,19,dim,'center',137,'Space');
            word([r.place+' / 8',r.integrity+'%',clock(r.time)+'.'+num(Math.floor(r.time*100)%100)][i],x,211,39,i===1?(r.integrity>45?green:'#ffb279'):white,'center',135);
          }
          word(msg('SCORE  ','分數  ','スコア  ')+r.score,278,292,55,gold);
          word(S.newBest?msg('NEW BEST!','新紀錄！','自己ベスト更新！'):msg('BEST   ','最佳成績   ','自己ベスト   ')+(S.best||0),278,345,23,cream,'center',440,'Space');
        }
      });
      const choose=msg('CHANGE PLATE','更換壽司','お皿を変える'),retry=msg('RACE AGAIN','再來一場','もう一度走る');
      if(pause){
        action('resume',x+91*k,y+165*k,374*k,76*k,msg('RESUME','繼續','レースに戻る'));
        action('restart',x+91*k,y+260*k,374*k,60*k,msg('RESTART','重新開始','最初からやり直す'),false);
        action('choose',x+91*k,y+334*k,374*k,60*k,choose,false);
        const tools=[...languageTools,['mute',muteLabel()]];
        tools.forEach(([id,name],i)=>tool(id,W/2+(i-1.5)*67*k,y+435*k,51*k,name));
      }else{
        action('restart',x+88*k,y+385*k,380*k,78*k,retry);
        action('choose',x+88*k,y+483*k,380*k,63*k,choose,false);
      }
    }
    function backdrop(layer){
      const ctx=layer.getContext('2d'),w=layer.width,h=layer.height;
      const dw=P?h*(art.width/art.height):w;
      ctx.drawImage(art,(w-dw)*.5,0,dw,h);
      const g=ctx.createRadialGradient(w*.5,h*.59,h*.19,w*.5,h*.51,Math.hypot(w,h)*.54);
      g.addColorStop(0,'#19080000');g.addColorStop(1,'#1c07016b');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    }
    function render(state,w,h){
      S=state;P=w/h<1.17;
      scale=P?min(w/480,h/854):min(w/1236,h/760);W=w/scale;H=h/scale;
      buttons=[];models=[];px=canvas.width/W;
      c.setTransform(px,0,0,px,0,0);c.clearRect(0,0,W,H);
      c.lineJoin=c.lineCap='round';
      if(S.mode==='choose')picker();
      else if(S.mode==='help')help();
      else if(S.mode==='loading'){
        box(0,0,W,H,'#1f0b05');c.drawImage(logo,W/2-203,H/2-143,406,203);
        word(msg('SETTING THE TABLE…','準備上菜…','開店準備中…'),W/2,H/2+110,28,gold);
      }else if(S.mode==='pause'||S.mode==='results')modal();
      else raceHUD();
      return {buttons,models};
    }
    return {render,backdrop};
  }
  Object.assign(window,{makeUI,SushiText:{languages,translate,names,zones}});
})();
