cc.game.onStart=function(){
 cc.view.adjustViewPort(false);
 cc.view.setDesignResolutionSize(480,640,cc.ResolutionPolicy.EXACT_FIT);
 cc.view.resizeWithBrowserSize(false);
 cc.director.runScene(new GameScene());
 document.getElementById('loading').hidden=true;
};
cc.game.run();
