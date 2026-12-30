'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
const {Race}=require('../src/race.js');
require('../src/interface.js');
const noop=()=>{};
const labels=[];
const painter=new Proxy({
  fillText(v,x,y){labels.push(String(v));},
  createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  scale(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y),'all HUD scales are finite');}
},{get:(o,k)=>o[k]||noop});
global.document={createElement:()=>({getContext:()=>painter})};
test('touch and keyboard overlays fit and each control has a unique target',()=>{
  const race=new Race(0);race.time=9.5;race.place=3;
  race.result={score:6440,integrity:91,place:3,time:66,outcome:'served'};
  for(const [width,height] of [[320,568],[390,844],[820,1180],[768,768],[844,390],[1024,768],[1366,768],[2560,1080]]){
    const ui=makeUI({width,height,getContext:()=>painter},{},{});
    for(const lang of ['en','zh-Hant','ja'])for(const touch of [true,false])for(const mode of ['choose','help','loading','countdown','race','rollout','pause','results']){
      labels.length=0;
      const {buttons,models}=ui.render({mode,race,lang,id:0,turn:0,t:2,held:{},count:2,touch,canFull:true},width,height);
      const check=width+'×'+height+' '+mode+' '+lang;
      assert.ok(!labels.includes('undefined')&&buttons.every(b=>b.label),check+' missing translation');
      if(mode==='choose'||mode==='pause'){
        assert.deepEqual(buttons.filter(b=>b.id.startsWith('lang-')).map(b=>b.label),['English','繁體中文','日本語']);
      }
      if(lang==='ja'){
        const keywords={choose:'お皿を選ぼう',help:'遊び方',loading:'開店準備中…',countdown:'位',race:'鮮度  100%',rollout:'お待ちどうさま！',pause:'一時停止',results:'お届け成功！'};
        assert.ok(labels.includes(keywords[mode]),check);
      }
      assert.equal(buttons.length,new Set(buttons.map(b=>b.id)).size,check);
      for(const a of buttons){
        assert.ok(a.x>=-.01&&a.y>=-.01&&a.x+a.w<=width+.01&&a.y+a.h<=height+.01,check+' '+a.id);
        for(const b of buttons){
          if(a===b)continue;
          const x=a.x+a.w/2,y=a.y+a.h/2;
          assert.ok(x<=b.x||x>=b.x+b.w||y<=b.y||y>=b.y+b.h,check+' '+a.id+' overlaps '+b.id);
        }
      }
      if(mode==='choose')assert.equal(models.at(-1)[0],0);
      if(mode==='race'){
        assert.ok(labels.includes('3')&&labels.includes('01:21'),check+' rank and time');
        assert.equal(buttons.some(b=>b.id==='boost'),touch);
      }
    }
  }
});
