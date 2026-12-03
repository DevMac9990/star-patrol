cc.game.onStart=function(){
 cc.view.adjustViewPort(false);
 cc.view.setDesignResolutionSize(480,900,cc.ResolutionPolicy.EXACT_FIT);
 cc.view.resizeWithBrowserSize(true);
 Promise.resolve().then(function(){
   cc.textureCache.addImage('assets/scene.svg',function(texture){
     if(!texture || texture instanceof Error){document.getElementById('loading').textContent='场景加载失败，请刷新重试';return;}
     cc.director.runScene(new GameScene());
     document.getElementById('loading').hidden=true;
   });
 }).catch(function(error){document.getElementById('loading').textContent='游戏加载失败，请刷新重试';console.error(error);});
};
cc.game.run();
