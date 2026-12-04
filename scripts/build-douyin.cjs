/* Build the existing Cocos scenes as an offline Douyin mini-game, without HTML. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist-douyin'),platform=path.join(root,'platform/douyin');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const config=JSON.parse(read('project.json')),modules=JSON.parse(read('vendor/cocos2d/moduleConfig.json')).module;
fs.mkdirSync(out,{recursive:true});
// Build a small state tree from the existing accessibility mirror, at build time only.
const body=read('index.html').match(/<body[^>]*>([\s\S]*?)<script/)[1];
const tree=[],stack=[{children:tree}];
for(const token of body.match(/<[^>]+>|[^<]+/g)||[]){if(token.startsWith('</')){if(stack.length>1)stack.pop();continue;}if(token.startsWith('<')){const tag=token.match(/^<([\w-]+)/)?.[1];if(!tag)continue;const attrs={};for(const m of token.slice(tag.length+1,-1).matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[m[1]]=m[2]??'';const node={tag,attrs,children:[],text:''};stack[stack.length-1].children.push(node);if(!['meta','link','br','hr','img','input'].includes(tag)&&!token.endsWith('/>'))stack.push(node);}else stack[stack.length-1].text+=token;}
const files=[],visited=new Set();function collect(name){if(visited.has(name))return;visited.add(name);for(const file of modules[name]){if(file.endsWith('.js')){if(!visited.has(file)){files.push(file);visited.add(file);}}else collect(file);}}
for(const name of ['base4webgl',...config.modules])collect(name);
const env=`var env=createDouyinEnvironment(tt,${JSON.stringify(tree)});var window=env.window,document=env.document,navigator=env.navigator,location=window.location,getComputedStyle=window.getComputedStyle,localStorage=env.localStorage,Event=env.Event,HTMLElement=env.HTMLElement,HTMLCanvasElement=env.HTMLCanvasElement,HTMLImageElement=env.HTMLImageElement,Image=env.Image;\n`;
let boot=read('vendor/cocos2d/CCBoot.js');
let engine=files.map(file=>read('vendor/cocos2d/'+file)).join('\n;\n');
// Remove optional dynamic class naming: normal Cocos constructors do not need eval.
engine=engine.replace(/if \(cc\.game\.config && cc\.game\.config\[cc\.game\.CONFIG_KEY\.exposeClassName\]\) \{[\s\S]*?Class = eval\(constructor\);\n        \}\n        else \{/, '{');
// Packaged assets are local; browser CORS retry logic is invalid on tt images.
engine=engine.replace("window.location.protocol !== 'https:' && img.crossOrigin && img.crossOrigin.toLowerCase() === \"anonymous\"", 'false');
const packedEngine=require('terser').minify_sync(boot+'\n;'+engine,{compress:false,mangle:false,format:{comments:false}}).code;
const runtimePatch=`
window.cc=cc;
// Local diagnostics expose only game state, never account or storage contents.
var lastGameState='';
setInterval(function(){var state=JSON.stringify({scene:!!(cc.director&&cc.director.getRunningScene()),screen:document.body.dataset.screen,controls:window.__gameDebug?.(),score:document.getElementById('score')?.textContent,moves:document.getElementById('moves')?.textContent});if(state!==lastGameState){lastGameState=state;console.log('[Douyin] game state',state);}},500);

cc.loader.loadJsWithImg=function(list,callback){if(list.length)throw new Error('Dynamic scripts are forbidden in mini-games');callback&&callback();};
cc.LabelTTF.__getFontHeightByDiv=function(name,size){return Math.ceil((typeof name==='object'?name.fontSize:size)*1.2);};

`;
let scripts='';for(const file of config.jsList){if(file==='src/music.js'){scripts+=read('platform/douyin/music.js');continue;}let source=read(file);if(file==='src/game.js')source=source.replace('let model=R.create(),', "if(tt.getSystemInfoSync().platform==='devtools')window.__gameDebug=function(){return {x:Math.round(model.player.x),y:Math.round(model.player.y)};};\nlet model=R.create(),");if(file==='src/ui.js')source=source.replace('ui.showHome();return ui;', 'ui.showHome();window.DouyinSidebar.attach(ui,U,cc);return ui;');if(file.endsWith('logic.js'))source=source.replace("typeof module==='object'&&module.exports",'false');
if(file==='src/game.js')source=source.replace("model=R.create();model.status='running';","model=R.create();model.status='running';if(window.DouyinSidebar.consume())model.shield=7;");
// Native effects instead of oscillator APIs unavailable on some mini-game hosts.
source=source.replace(/function playSound\(count=2\)\{[^\n]+\}/, 'function playSound(){window.GameAudio.playEffect();}').replace(/function tone\(freq=\d+\)\{[^\n]+\}/,'function tone(){window.GameAudio.playEffect();}');
scripts+='\n;'+source.replaceAll('assets/cover-flare.webp','assets/cover-douyin.jpg')+'\n';if(file.endsWith('logic.js'))scripts+='var LemonRules=window.LemonRules,SnakeRules=window.SnakeRules,FlightRules=window.FlightRules;\n';if(file.endsWith('art.js'))scripts+='var LemonArt=window.LemonArt;\n';if(file.endsWith('ui.js'))scripts+='var GameUI=window.GameUI;\n';if(file.endsWith('game.js'))scripts+='var LemonScene=window.LemonScene,GameScene=window.GameScene;\n';}
const nativeConfig={...config,jsList:[],registerSystemEvent:true,exposeClassName:false};
let main=read('main.js').replaceAll('assets/cover-flare.webp','assets/cover-douyin.jpg').replace('cc.game.onStart=function(){',"cc.game.onStart=function(){console.log('[Douyin] onStart');").replace('cc.view.adjustViewPort(false);','cc.view.adjustViewPort(false);cc.view.enableAutoFullScreen(false);').replace('cc.view.resizeWithBrowserSize(true);','cc.view.resizeWithBrowserSize(false);').replace(/cc.director.runScene\(new (LemonScene|GameScene)\(\)\);/, 'cc.director.runScene(env.fitScene(new $1()));').replace('cc.game.run();',`cc.game.run(${JSON.stringify(nativeConfig)});`);
fs.writeFileSync(path.join(out,'game.js'),'(function(){\n'+read('platform/douyin/adapter.js')+'\n'+env+read('platform/douyin/sidebar.js')+'\nvar sidebar=createDouyinSidebar(tt);window.DouyinSidebar=sidebar;\n'+packedEngine+'\n;'+runtimePatch+'\n;'+scripts+'\n;'+main+'\n})();\n');
fs.writeFileSync(path.join(out,'game.json'),JSON.stringify({deviceOrientation:'portrait',showStatusBar:false},null,2)+'\n');
const previousConfig=path.join(out,'project.config.json');const previousAppid=fs.existsSync(previousConfig)?JSON.parse(fs.readFileSync(previousConfig,'utf8')).appid:'';
const appid=process.env.DOUYIN_APP_ID||previousAppid||'';if(appid&&appid!=='testAppId'&&!/^tt[\da-z]+$/i.test(appid))throw new Error('Invalid DOUYIN_APP_ID');
fs.writeFileSync(path.join(out,'project.config.json'),JSON.stringify({appid,projectname:JSON.parse(read('package.json')).name,compileType:'game',setting:{urlCheck:true,es6:true,minified:true},simulatorType:'game'},null,2)+'\n');
for(const file of ['assets/cover-douyin.jpg','assets/audio/bgm-douyin.m4a',...(fs.existsSync(path.join(root,'assets/sprites'))?fs.readdirSync(path.join(root,'assets/sprites')).filter(x=>x.endsWith('.png')).map(x=>'assets/sprites/'+x):['assets/apple-flare.png'])]){const target=path.join(out,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,file),target);}
for(const old of ['assets/cover-flare.webp','assets/cover-douyin.png']){const file=path.join(out,old);if(fs.existsSync(file))fs.unlinkSync(file);}
const oldTrack=path.join(out,'assets/audio/bgm.wav');if(fs.existsSync(oldTrack))fs.unlinkSync(oldTrack);
// Short original sound effect in PCM WAV, reproducible without third-party assets.
const rate=22050,count=Math.round(rate*.22),wav=Buffer.alloc(44+count*2);wav.write('RIFF');wav.writeUInt32LE(36+count*2,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(count*2,40);for(let i=0;i<count;i++){const t=i/rate,fade=Math.min(1,t/.008)*Math.pow(1-i/count,2);wav.writeInt16LE(Math.round(Math.sin(2*Math.PI*(660*t+700*t*t))*fade*9000),44+i*2);}fs.writeFileSync(path.join(out,'assets/audio/effect.wav'),wav);
fs.copyFileSync(path.join(root,'vendor/cocos2d/licenses/LICENSE_cocos2d-html5.txt'),path.join(out,'LICENSE-cocos2d.txt'));
console.log('Built '+out+'; '+files.length+' Cocos modules. Import as a mini-game in Douyin IDE.');
