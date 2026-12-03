/* Local looping soundtrack; playback starts only after a player gesture. */
(function(){'use strict';
const button=document.getElementById('sound');
const track=document.createElement('audio');
track.id='game-bgm';track.src='assets/audio/bgm.wav';track.loop=true;
track.preload='auto';track.volume=.38;track.hidden=true;
track.setAttribute('aria-label','游戏背景音乐');document.body.appendChild(track);
track.dataset.state='idle';
for(const event of ['playing','pause','ended'])track.addEventListener(event,()=>{track.dataset.state=event;});
track.addEventListener('timeupdate',()=>{track.dataset.position=track.currentTime.toFixed(2);});
track.addEventListener('error',()=>{track.dataset.state='error';});
let unlocked=false,focused=true;
function sync(){
 const enabled=button.getAttribute('aria-pressed')==='true';
 const active=unlocked&&enabled&&focused&&!document.hidden&&document.body.dataset.screen==='playing';
 if(active){if(track.paused){const pending=track.play();if(pending)pending.catch(error=>{if(error.name!=='AbortError')track.dataset.state='blocked';});}}
 else track.pause();
}
function unlock(){unlocked=true;sync();}
// Cocos updates the screen after the native touch/keyboard event finishes.
for(const event of ['pointerdown','pointerup','touchend','keydown','click'])document.addEventListener(event,unlock,{capture:true,passive:true});
new MutationObserver(sync).observe(button,{attributes:true,attributeFilter:['aria-pressed']});
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-screen']});
document.addEventListener('visibilitychange',sync);
window.addEventListener('blur',()=>{focused=false;sync();});
window.addEventListener('focus',()=>{focused=true;sync();});
})();
