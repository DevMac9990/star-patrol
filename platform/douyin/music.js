/* Douyin native audio and lifecycle, shared sound preference with the Cocos HUD. */
(function(){
 const track=tt.createInnerAudioContext();track.src='assets/audio/bgm-douyin.m4a';track.loop=true;track.volume=.38;
 let playing=false,unlocked=false,failed=false,progressLogged=false;
 if(track.onPlay)track.onPlay(()=>{progressLogged=false;console.log('[Douyin] BGM play');});
 if(track.onPause)track.onPause(()=>console.log('[Douyin] BGM pause'));
 if(track.onTimeUpdate)track.onTimeUpdate(()=>{if(!progressLogged&&track.currentTime>.15){progressLogged=true;console.log('[Douyin] BGM progress',track.currentTime);}});
 track.onError(error=>{failed=true;playing=false;console.error('BGM playback failed',error);});
 const unlock=()=>{unlocked=true;failed=false;sync();};document.addEventListener('pointerdown',unlock);document.addEventListener('pointerup',unlock);
 function sync(){const active=unlocked&&!document.hidden&&document.body.dataset.screen==='playing'&&document.getElementById('sound').getAttribute('aria-pressed')==='true';if(active&&!playing&&!failed){track.play();playing=true;}else if(!active&&playing){track.pause();playing=false;}}
 document.addEventListener('visibilitychange',sync);setInterval(sync,100);
 const effects=Array.from({length:3},()=>{const a=tt.createInnerAudioContext();a.src='assets/audio/effect.wav';a.volume=.3;return a;});let next=0;
 window.GameAudio={playEffect(){if(document.hidden||document.getElementById('sound').getAttribute('aria-pressed')!=='true')return;const a=effects[next++%effects.length];a.stop();a.play();}};
})();
