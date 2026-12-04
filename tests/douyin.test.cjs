/* Contract smoke test: boot the actual Cocos bundle without browser DOM globals.
 * Graphics/audio are host doubles; this does not replace Douyin IDE/device QA. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
test('Douyin package boots Cocos, accepts touch, persists sound and pauses on hide',async()=>{
 execFileSync(process.execPath,[path.join(root,'scripts/build-douyin.cjs')]);
 const callbacks={},frames=[],intervals=[],timers=new Set(),errors=[],audio=[],store=new Map();
 const later=(fn,delay)=>{const id=setTimeout(()=>{timers.delete(id);fn();},delay);timers.add(id);return id;};
 class Canvas {constructor(){this.width=390;this.height=844;}getContext(type){if(type!=='2d')return null;return new Proxy({canvas:this,measureText:t=>({width:String(t).length*20}),getImageData:()=>({data:new Uint8ClampedArray(4)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(obj,key)=>key in obj?obj[key]:()=>{},set:(obj,key,value)=>(obj[key]=value,true)});}}
 class Image {constructor(){this.width=512;this.height=512;this.complete=true;this.listeners={};}set src(v){this._src=v;later(()=>{if(!fs.existsSync(path.join(root,'dist-douyin',v))||v.endsWith('.webp')){this.onerror?.(new Error('Unsupported or missing packaged image: '+v));return;}this.onload?.();for(const cb of (this.listeners.load||[]).slice())cb.call(this);},0);}get src(){return this._src;}addEventListener(type,fn){(this.listeners[type]||=[]).push(fn);}removeEventListener(type,fn){this.listeners[type]=(this.listeners[type]||[]).filter(x=>x!==fn);}setAttribute(){}getAttribute(){return null;}}
 const tt={checkScene:o=>o.success({isExist:true}),navigateToScene:o=>o.success(),getSystemInfoSync:()=>({windowWidth:390,windowHeight:844,pixelRatio:3,platform:'devtools',statusBarHeight:44,safeArea:{top:44,bottom:810}}),createCanvas:()=>new Canvas(),createImage:()=>new Image(),createInnerAudioContext:()=>{const a={playing:false,play(){this.playing=true;},pause(){this.playing=false;},stop(){this.playing=false;},onError(fn){this.error=fn;}};audio.push(a);return a;},getStorageSync:k=>store.get(k),setStorageSync:(k,v)=>store.set(k,v),removeStorageSync:k=>store.delete(k)};
 for(const api of ['onTouchStart','onTouchMove','onTouchEnd','onTouchCancel','onShow','onHide'])tt[api]=fn=>callbacks[api]=fn;
 const ctx=vm.createContext({tt,console:{log(){},warn(){},error(...args){errors.push(args.map(String).join(' '));}},setTimeout:later,clearTimeout,setInterval:fn=>(intervals.push(fn),intervals.length),clearInterval(){},requestAnimationFrame:fn=>(frames.push(fn),frames.length),cancelAnimationFrame(){},performance:{now:()=>Date.now()}});
 let code=fs.readFileSync(path.join(root,'dist-douyin/game.js'),'utf8');
 code=code.replace(/\}\)\(\);\n$/,'globalThis.smoke={env,cc,GameUI};\n})();\n');
 try{
  vm.runInContext(code,ctx,{timeout:5000});
  await new Promise(resolve=>setTimeout(resolve,80));
  for(let i=0;i<3;i++)frames.shift()?.();
  assert.deepEqual(errors,[]);assert.ok(ctx.smoke.cc.director.getRunningScene(),'Cocos scene must load');
  const doc=ctx.smoke.env.document;assert.equal(doc.body.dataset.screen,'home');
  const touch=(api,x,y)=>callbacks[api]({changedTouches:[{identifier:1,clientX:x,clientY:y}],touches:[]});
  const tap=(x,y)=>{touch('onTouchStart',x,y);touch('onTouchEnd',x,y);};
  const start=ctx.smoke.cc.director.getRunningScene().convertToWorldSpace(ctx.smoke.cc.p(240,160));
  tap(start.x*390/480,(900-start.y)*844/900);ctx.smoke.GameUI.current.sync(true);intervals.forEach(fn=>fn());
  assert.equal(doc.body.dataset.screen,'playing','Native touch starts game');assert.ok(audio[0].playing,'Native BGM starts');
  doc.getElementById('sound').click();intervals.forEach(fn=>fn());assert.equal(audio[0].playing,false);assert.ok([...store.keys()].some(k=>k.endsWith('-sound')));
  doc.getElementById('sound').click();intervals.forEach(fn=>fn());assert.ok(audio[0].playing);
  callbacks.onHide();intervals.forEach(fn=>fn());assert.equal(audio[0].playing,false);assert.equal(doc.hidden,true);
  callbacks.onShow();ctx.smoke.GameUI.current.sync(true);intervals.forEach(fn=>fn());assert.equal(doc.hidden,false);
  if(doc.getElementById('pause'))assert.equal(doc.body.dataset.screen,'paused','Returning does not silently resume movement');
  else assert.equal(audio[0].playing,true);
  const sidebar=ctx.smoke.env.window.DouyinSidebar;sidebar.show({launch_from:'homepage',location:'sidebar_card'});assert.equal(sidebar.claim(),true);doc.getElementById('restart').click();assert.match(doc.getElementById('status-text').textContent,/7 秒/,'Next run starts with the real shield');assert.equal(sidebar.status().pending,false);assert.equal(sidebar.claim(),false);
  assert.deepEqual(errors,[]);
 }finally{for(const timer of timers)clearTimeout(timer);}
});
