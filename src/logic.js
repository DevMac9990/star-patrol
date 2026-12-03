(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FlightRules=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';const W=480,H=640;
function create(){return{status:'ready',player:{x:240,y:75},lives:3,score:0,kills:0,level:1,time:0,fire:0,spawn:.6,enemies:[],bullets:[],hostile:[],pickups:[],particles:[],invulnerable:1.5,shield:0,events:[]};}
function hit(a,b,r){return Math.hypot(a.x-b.x,a.y-b.y)<r;}
function damage(s){if(s.invulnerable>0||s.shield>0)return false;s.lives--;s.invulnerable=1.65;s.events.push({type:'hurt',x:s.player.x,y:s.player.y});if(s.lives<=0)s.status='over';return true;}
function spawnEnemy(s,random){const heavy=random()<.22;const x=32+random()*416;s.enemies.push({x,y:H+30,startX:x,age:0,r:heavy?23:16,hp:heavy?3:1,heavy,speed:(heavy?44:66)+Math.min(100,s.level*7),shoot:heavy?2.3:3.8,phase:random()*Math.PI*2});}
function update(s,dt,input={},random=Math.random){s.events=[];if(s.status!=='running')return s.events;dt=Math.max(0,Math.min(.05,dt));s.time+=dt;s.level=1+Math.floor(s.score/200);s.invulnerable=Math.max(0,s.invulnerable-dt);s.shield=Math.max(0,s.shield-dt);
let vx=(input.right?1:0)-(input.left?1:0),vy=(input.up?1:0)-(input.down?1:0);if(vx||vy){const length=Math.hypot(vx,vy);s.player.x+=vx/length*330*dt;s.player.y+=vy/length*330*dt;}else if(input.target){const dx=input.target.x-s.player.x,dy=input.target.y-s.player.y,length=Math.hypot(dx,dy),amount=Math.min(length,550*dt);if(length){s.player.x+=dx/length*amount;s.player.y+=dy/length*amount;}}
s.player.x=Math.max(25,Math.min(W-25,s.player.x));s.player.y=Math.max(32,Math.min(H-40,s.player.y));
s.fire-=dt;if(s.fire<=0){s.fire=.15;s.bullets.push({x:s.player.x-7,y:s.player.y+23},{x:s.player.x+7,y:s.player.y+23});}
s.spawn-=dt;if(s.spawn<=0){s.spawn=Math.max(.32,.92-s.level*.045);spawnEnemy(s,random);}
for(const b of s.bullets)b.y+=520*dt;
for(const e of s.enemies){e.age+=dt;e.y-=e.speed*dt;e.x=Math.max(25,Math.min(W-25,e.startX+Math.sin(e.age*1.6+e.phase)*22));e.shoot-=dt;if(e.shoot<=0&&e.y>80&&e.y<610){e.shoot=e.heavy?2.3:3.8;const dx=s.player.x-e.x,dy=s.player.y-e.y,n=Math.hypot(dx,dy)||1;s.hostile.push({x:e.x,y:e.y-18,vx:dx/n*135,vy:dy/n*135});}}
for(const b of s.hostile){b.x+=b.vx*dt;b.y+=b.vy*dt;}
for(const b of s.bullets){for(const e of s.enemies){if(!b.dead&&!e.dead&&hit(b,e,e.r+3)){b.dead=true;e.hp--;if(e.hp<=0){e.dead=true;s.kills++;s.score+=e.heavy?30:10;s.events.push({type:'kill',x:e.x,y:e.y,heavy:e.heavy});if(s.kills%8===0)s.pickups.push({x:e.x,y:e.y});}}}}
for(const e of s.enemies){if(!e.dead&&hit(e,s.player,e.r+12)){e.dead=true;damage(s);}}
for(const b of s.hostile){if(!b.dead&&hit(b,s.player,13)){b.dead=true;damage(s);}}
for(const p of s.pickups){p.y-=65*dt;if(hit(p,s.player,30)){p.dead=true;s.shield=7;s.events.push({type:'shield',x:p.x,y:p.y});}}
s.bullets=s.bullets.filter(b=>!b.dead&&b.y<H+25);s.enemies=s.enemies.filter(e=>!e.dead&&e.y>-40);s.hostile=s.hostile.filter(b=>!b.dead&&b.y>-20&&b.y<H+30&&b.x>-20&&b.x<W+20);s.pickups=s.pickups.filter(p=>!p.dead&&p.y>-20);return s.events;
}
return{W,H,create,hit,damage,update};
});
