/* Local Cocos2d-JS bridge for the Douyin mini-game host. No browser DOM required. */
function createDouyinEnvironment(tt, tree) {
 const info=tt.getSystemInfoSync(), width=info.windowWidth, height=info.windowHeight;
 const screen=tt.createCanvas(); // Must be the first canvas in a mini-game.
 const listeners=new WeakMap();
 function events(node){listeners.set(node,{});node.addEventListener=(type,fn)=>{const all=listeners.get(node);(all[type]||(all[type]=[])).push(fn);};node.removeEventListener=(type,fn)=>{const all=listeners.get(node);all[type]=(all[type]||[]).filter(x=>x!==fn);};node.dispatchEvent=e=>{if(!e.target)e.target=node;for(const fn of (listeners.get(node)[e.type]||[]).slice())fn.call(node,e);const handler=node['on'+e.type];if(handler)handler.call(node,e);return true;};return node;}
 function Event(type){this.type=type;this.preventDefault=function(){};this.stopPropagation=function(){};this.stopImmediatePropagation=function(){};}
 class Element {
  constructor(tag='div'){events(this);this.tagName=tag.toUpperCase();this.children=[];this.style={};this.dataset={};this.attributes={};this.hidden=false;this.disabled=false;this.className='';this._text='';this.scrollLeft=this.scrollTop=this.clientLeft=this.clientTop=0;this.classList={contains:c=>this.className.split(/\s+/).includes(c),add:c=>{if(!this.classList.contains(c))this.className+=' '+c;},remove:c=>{this.className=this.className.split(/\s+/).filter(x=>x!==c).join(' ');},toggle:(c,on)=>{on=on===undefined?!this.classList.contains(c):on;this.classList[on?'add':'remove'](c);}};}
  get textContent(){return this._text+this.children.map(n=>n.textContent||'').join('');}
  set textContent(value){this._text=String(value);this.children=[];}
  get innerHTML(){return this.textContent;}
  set innerHTML(value){this.textContent=String(value).replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ');}
  get firstChild(){return this.children[0]||this;}
  get parentElement(){return this.parentNode;}
  get clientWidth(){return parseFloat(this.style.width)||width;}
  get clientHeight(){return this.style.fontSize?Math.ceil(parseFloat(this.style.fontSize)*1.2):(parseFloat(this.style.height)||height);}
  appendChild(n){if(n.parentNode)n.parentNode.removeChild(n);this.children.push(n);n.parentNode=this;return n;}
  insertBefore(n,before){this.appendChild(n);const index=this.children.indexOf(before);if(index>=0){this.children.pop();this.children.splice(index,0,n);}return n;}
  removeChild(n){this.children=this.children.filter(x=>x!==n);n.parentNode=null;return n;}
  setAttribute(k,v){v=String(v);this.attributes[k]=v;if(k==='class')this.className=v;else if(k.startsWith('data-'))this.dataset[k.slice(5)]=v;else if(['width','height'].includes(k))this[k]=Number(v);else this[k]=v;}
  getAttribute(k){return k==='class'?this.className:(this.attributes[k]??null);}
  removeAttribute(k){delete this.attributes[k];}
  focus(){document.activeElement=this;}
  click(){if(!this.disabled)this.dispatchEvent(new Event('click'));}
  getBoundingClientRect(){return {left:0,top:0,width,height,right:width,bottom:height};}
  querySelectorAll(selector){const parts=selector.trim().split(/\s+/),part=parts.pop();const match=n=>{if(!n.tagName)return false;if(part[0]==='#')return n.id===part.slice(1);if(part[0]==='.')return n.classList.contains(part.slice(1));if(part[0]==='['){const m=part.match(/^\[([^=\]]+)(?:=["']?([^"'\]]+)["']?)?\]$/);return m&&(m[2]===undefined?n.getAttribute(m[1])!==null:n.getAttribute(m[1])===m[2]);}return n.tagName.toLowerCase()===part.toLowerCase();};const result=[];const walk=node=>{for(const n of node.children||[]){if(match(n)){let ancestor=n.parentNode,ok=true;for(let i=parts.length-1;i>=0;i--){const p=parts[i];while(ancestor&&!(p[0]==='.'?ancestor.classList?.contains(p.slice(1)):ancestor.tagName?.toLowerCase()===p.toLowerCase()))ancestor=ancestor.parentNode;if(!ancestor){ok=false;break;}ancestor=ancestor.parentNode;}if(ok)result.push(n);}walk(n);}};walk(this);return result;}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
 }
 Object.defineProperty(Element,Symbol.hasInstance,{value:object=>Boolean(object&&object.tagName)});
 const images=new WeakSet(),canvases=new WeakSet();
 function ImageClass(){}function CanvasClass(){}
 Object.defineProperty(ImageClass,Symbol.hasInstance,{value:object=>Boolean(object&&images.has(object))});
 Object.defineProperty(CanvasClass,Symbol.hasInstance,{value:object=>Boolean(object&&canvases.has(object))});
 function createImage(){const img=tt.createImage(),all={};images.add(img);img.addEventListener=(type,fn)=>{(all[type]||(all[type]=[])).push(fn);};img.removeEventListener=(type,fn)=>{all[type]=(all[type]||[]).filter(x=>x!==fn);};for(const type of ['load','error'])img['on'+type]=event=>{for(const fn of (all[type]||[]).slice())fn.call(img,event);};return img;}

 function canvasElement(canvas){canvases.add(canvas);const base=new Element('canvas');for(const k of Object.keys(base))if(!(k in canvas))canvas[k]=base[k];for(const k of Object.getOwnPropertyNames(Element.prototype)){if(k==='constructor'||k in canvas)continue;Object.defineProperty(canvas,k,Object.getOwnPropertyDescriptor(Element.prototype,k));}events(canvas);return canvas;}
 canvasElement(screen);screen.id='gameCanvas';screen.width=width;screen.height=height;
 const document=events(new Element('document'));document.documentElement=new Element('html');document.documentElement.ontouchstart=null;document.appendChild(document.documentElement);document.head=new Element('head');document.body=new Element('body');document.documentElement.appendChild(document.head);document.documentElement.appendChild(document.body);document.hidden=false;document.activeElement=null;
 document.getElementById=id=>document.querySelector('#'+id);document.getElementsByTagName=tag=>document.querySelectorAll(tag);document.getElementsByName=name=>document.querySelectorAll('[name="'+name+'"]');
 document.createElement=tag=>{if(tag.toLowerCase()==='canvas')return canvasElement(tt.createCanvas());if(['img','image'].includes(tag.toLowerCase()))return createImage();return new Element(tag);};
 function inflate(data,parent){const el=data.tag==='canvas'?screen:new Element(data.tag);for(const [k,v] of Object.entries(data.attrs||{})){if(k==='hidden'||k==='disabled')el[k]=true;else el.setAttribute(k,v);}el._text=data.text||'';parent.appendChild(el);for(const n of data.children||[])inflate(n,el);}
 for(const child of tree)inflate(child,document.body);
 const storage={getItem:k=>{const v=tt.getStorageSync(k);return v===''||v===undefined?null:String(v);},setItem:(k,v)=>tt.setStorageSync(k,String(v)),removeItem:k=>tt.removeStorageSync(k)};
 const navigator={userAgent:'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/100.0 Mobile DouyinMiniGame',platform:info.platform,appVersion:'5.0',language:info.language||'zh-CN'};
 const window=events({document,navigator,innerWidth:width,innerHeight:height,devicePixelRatio:info.pixelRatio||1,pageXOffset:0,pageYOffset:0,localStorage:storage,location:{protocol:'tt:',href:'game.js'},setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame:typeof requestAnimationFrame==='function'?requestAnimationFrame:fn=>setTimeout(()=>fn(Date.now()),16),cancelAnimationFrame:typeof cancelAnimationFrame==='function'?cancelAnimationFrame:clearTimeout,getComputedStyle:n=>n.style,scrollTo(){},focus(){}});window.window=window;window.top=window;window.parent=window;
 const touches=e=>(e.changedTouches||[]).map(t=>({identifier:t.identifier,clientX:t.clientX??t.x,clientY:t.clientY??t.y,pageX:t.clientX??t.x,pageY:t.clientY??t.y}));
 for(const [api,type] of [['onTouchStart','touchstart'],['onTouchMove','touchmove'],['onTouchEnd','touchend'],['onTouchCancel','touchcancel']])tt[api](e=>{const event=new Event(type);event.changedTouches=touches(e);event.touches=e.touches||[];screen.dispatchEvent(event);document.dispatchEvent(new Event(type==='touchstart'?'pointerdown':type==='touchend'?'pointerup':type));});
 tt.onHide(()=>{document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('blur'));});
 tt.onShow(options=>{if(window.DouyinSidebar)window.DouyinSidebar.show(options);document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'));});
 function fitScene(scene){
  const top=Math.max(info.statusBarHeight||0,info.safeArea?.top||0)+48;
  const bottom=Math.max(12,Math.min(60,height-(info.safeArea?.bottom||height)));
  const scale=Math.min(width/480,Math.max(100,height-top-bottom)/900);
  scene.setAnchorPoint(0,0);scene.setScaleX(scale*480/width);scene.setScaleY(scale*900/height);
  scene.setPosition((width-480*scale)*.5*480/width,(bottom+(height-top-bottom-900*scale)*.5)*900/height);
  return scene;
 }
 return {window,document,navigator,localStorage:storage,Event,HTMLElement:Element,HTMLCanvasElement:CanvasClass,HTMLImageElement:ImageClass,Image:createImage,canvas:screen,fitScene};
}
