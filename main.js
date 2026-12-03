cc.game.onStart=function(){
 cc.view.adjustViewPort(false);
 cc.view.enableRetina(true);
 cc.view.setDesignResolutionSize(480,900,cc.ResolutionPolicy.EXACT_FIT);
 cc.view.resizeWithBrowserSize(true);
 Promise.all(["assets/sprites/player-flare.png", "assets/sprites/enemy-flare.png", "assets/sprites/heavy-flare.png", "assets/sprites/shield-flare.png"].map(file=>new Promise((resolve,reject)=>cc.textureCache.addImage(file,t=>t&&!(t instanceof Error)?resolve():reject(new Error('Texture load failed')))))).then(function(){
   cc.textureCache.addImage('assets/cover-flare.webp',function(texture){
     if(!texture || texture instanceof Error){document.getElementById('loading').textContent='场景加载失败，请刷新重试';return;}
     cc.director.runScene(new GameScene());
     document.getElementById('loading').hidden=true;
   });
 }).catch(function(error){document.getElementById('loading').textContent='游戏加载失败，请刷新重试';console.error(error);});
};
cc.game.run();
