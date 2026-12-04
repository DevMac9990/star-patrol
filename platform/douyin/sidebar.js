/* Native sidebar return rewards. Store claim and credit in one write. */
function createDouyinSidebar(tt){
 let launch={},available=false,refresh=()=>{};
 const key='sidebar-reward-v1';
 const read=()=>{try{return tt.getStorageSync(key)||{};}catch{return {};}};
 const day=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');};
 const eligible=()=>launch.launch_from==='homepage'&&launch.location==='sidebar_card';
 function show(options){launch=options||{};console.log('[Douyin] sidebar return',eligible());refresh();}
 // Register synchronously before loading the engine; retain every hot launch.
 // The adapter registers onShow synchronously and forwards every launch here.
 try{launch=tt.getLaunchOptionsSync?tt.getLaunchOptionsSync():{};}catch{}
 const api={show,get available(){return available;},status(){const s=read();return {available,eligible:eligible(),claimed:s.day===day(),pending:!!s.pending};},
 claim(){if(!available||!eligible())return false;const s=read();if(s.day===day()||s.pending)return false;try{tt.setStorageSync(key,{day:day(),pending:true});}catch{return false;}console.log('[Douyin] sidebar reward claimed');refresh();return true;},
 consume(){const s=read();if(!s.pending)return false;try{tt.setStorageSync(key,{day:s.day,pending:false});}catch{return false;}console.log('[Douyin] sidebar reward consumed');return true;},
 navigate(){if(!available)return;close();tt.navigateToScene({scene:'sidebar',success(){console.log('[Douyin] sidebar navigation success');},fail(){console.log('[Douyin] sidebar navigation failed');open('暂时无法打开，请稍后再试');}});},
 attach(ui,U,cc){let entry;
 const home=ui.showHome;ui.showHome=function(){home();entry=U.button(ui.screen,325,322,130,49,'★ 入口有奖',()=>open(),'gold',17);entry.setVisible(available);};
 const layer=new cc.Node();ui.scene.addChild(layer,600);layer.setVisible(false);
 cc.eventManager.addListener({event:cc.EventListener.TOUCH_ONE_BY_ONE,swallowTouches:true,onTouchBegan:()=>layer.isVisible()},layer);
 const reward=ui.kind==='lemon'?'本关增加 3 次消除步数':ui.kind==='snake'?'下局前 20 秒获得慢速加成':'下局开局获得 7 秒护盾';
 close=()=>layer.setVisible(false);
 open=(message)=>{layer.removeAllChildren();layer.setVisible(true);layer.addChild(new cc.LayerColor(U.color('#07131c',220),480,900));U.box(layer,30,239,420,424,ui.dark?'#183b5c':'#f9dfa0',ui.dark?'#65b5d2':'#6d4729',24,4);U.text(layer,'★  每日复访礼  ★',240,611,28,ui.dark?'#ffe293':'#71401f');U.text(layer,reward,240,551,20,ui.dark?'#c4e4eb':'#71401f');U.text(layer,'1. 前往抖音首页侧边栏\n2. 点击本游戏，再次进入\n3. 回到这里领取每日奖励',240,459,19,ui.dark?'#c4e4eb':'#82613c',null,350);const s=api.status();U.text(layer,message||(s.pending?'奖励已存好，开始游戏即可使用':s.claimed?'今天的奖励已领取，明天再来吧':''),240,376,16,ui.dark?'#ffe293':'#82613c',null,350);const b=U.button(layer,64,294,352,58,s.pending||s.claimed?'已领取':s.eligible?'领取奖励':'去首页侧边栏',()=>{if(api.status().eligible){if(api.claim()){if(ui.kind==='lemon')window.__applySidebarReward?.();open('领取成功，祝你玩得开心！');}else open('奖励暂未领取，请稍后再试');}else api.navigate();},'gold',23);b.enabled=!s.pending&&!s.claimed;U.button(layer,175,249,130,28,'返回游戏',close,ui.dark?'blue':'wood',15);};
 refresh=()=>{if(entry)entry.setVisible(available);if(layer.isVisible())open();};ui.showHome();
 }};
 let open=()=>{},close=()=>{};
 if(typeof tt.checkScene==='function'&&typeof tt.navigateToScene==='function')tt.checkScene({scene:'sidebar',success(r){available=r.isExist===true;refresh();},fail(){available=false;refresh();}});
 return api;
}
