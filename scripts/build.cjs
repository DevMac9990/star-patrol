/* Copy an offline-ready site and only the engine modules selected by project.json. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist');
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','style.css','main.js','project.json','src','assets'])fs.cpSync(path.join(root,file),path.join(out,file),{recursive:true});
const engine=path.join(root,'vendor/cocos2d'),modules=JSON.parse(fs.readFileSync(path.join(engine,'moduleConfig.json'))).module;
const files=new Set(['CCBoot.js','moduleConfig.json','licenses/LICENSE_cocos2d-html5.txt','licenses/LICENSE_cocos2d-x.txt']);
const visited=new Set();function collect(name){if(visited.has(name))return;visited.add(name);for(const file of modules[name]){if(file.endsWith('.js'))files.add(file);else collect(file);}}
for(const name of ['base4webgl',...JSON.parse(fs.readFileSync(path.join(root,'project.json'))).modules])collect(name);
for(const file of files){const dest=path.join(out,'vendor/cocos2d',file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(engine,file),dest);}
console.log(`Built dist/ with ${files.size} local Cocos engine files. No CDN or package runtime required.`);


// Fingerprint the release so returning players receive the matching scene scripts.
const crypto=require('node:crypto');
const config=JSON.parse(fs.readFileSync(path.join(root,'project.json'),'utf8'));
const releaseFiles=['main.js','style.css','project.json',...config.jsList];
const hash=crypto.createHash('sha256');
for(const file of releaseFiles)hash.update(fs.readFileSync(path.join(root,file)));
const version=hash.digest('hex').slice(0,12);
config.jsList=config.jsList.map(file=>file+'?v='+version);
const htmlFile=path.join(out,'index.html');
let html=fs.readFileSync(htmlFile,'utf8');
html=html.replace('href="style.css"','href="style.css?v='+version+'"');
html=html.replace('<script src="main.js"></script>','<script>document.ccConfig='+JSON.stringify(config)+';</script><script src="main.js?v='+version+'"></script>');
fs.writeFileSync(htmlFile,html);
console.log('Release version: '+version);
