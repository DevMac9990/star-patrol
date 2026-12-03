const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function setup(){
 const handlers={},observers=[],options={};
 const button={enabled:'true',getAttribute(){return this.enabled;}};
 const track={dataset:{},addEventListener(){},paused:true,plays:0,pauses:0,setAttribute(){},play(){this.paused=false;this.plays++;return Promise.resolve();},pause(){this.paused=true;this.pauses++;}};
 const document={hidden:false,body:{dataset:{screen:'home'},appendChild(){}},getElementById:()=>button,createElement:()=>track,addEventListener:(name,fn,opt)=>{handlers[name]=fn;options[name]=opt;}};
 const window={addEventListener:(name,fn,opt)=>{handlers[name]=fn;options[name]=opt;}};
 class MutationObserver{constructor(fn){observers.push(fn);}observe(){}}
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../src/music.js'),'utf8'),{document,window,MutationObserver});
 return {track,button,document,handlers,options,sync:()=>observers.forEach(fn=>fn())};
}
test('music waits for a gesture and gameplay, and configures a local loop',()=>{
 const t=setup();assert.equal(t.options.keydown.capture,true);t.document.body.dataset.screen='playing';t.sync();assert.equal(t.track.plays,0);
 t.handlers.pointerup();assert.equal(t.track.paused,false);assert.equal(t.track.loop,true);
 assert.equal(t.track.src,'assets/audio/bgm.wav');assert.ok(t.track.volume<.5);
 t.sync();assert.equal(t.track.plays,1);
});
test('mute stops music and unmute resumes it without restarting the track',()=>{
 const t=setup();t.document.body.dataset.screen='playing';t.handlers.click();
 t.track.currentTime=12;t.button.enabled='false';t.sync();assert.equal(t.track.paused,true);
 t.button.enabled='true';t.sync();assert.equal(t.track.paused,false);assert.equal(t.track.currentTime,12);
});
test('home, pause and result dialogs stop the loop; returning to play resumes',()=>{
 const t=setup();t.handlers.keydown();
 for(const screen of ['home','paused','dialog']){
  t.document.body.dataset.screen='playing';t.sync();assert.equal(t.track.paused,false);
  t.document.body.dataset.screen=screen;t.sync();assert.equal(t.track.paused,true);
 }
});
test('hidden or unfocused pages stay silent until active again',()=>{
 const t=setup();t.document.body.dataset.screen='playing';t.handlers.touchend();
 t.document.hidden=true;t.handlers.visibilitychange();assert.equal(t.track.paused,true);
 t.document.hidden=false;t.handlers.visibilitychange();assert.equal(t.track.paused,false);
 t.handlers.blur();assert.equal(t.track.paused,true);t.handlers.focus();assert.equal(t.track.paused,false);
});
