/* graba las respuestas reales de red de la app (modo Android TV) para repetir las pruebas sin internet */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});const REC={};const log=[];
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{
 try{const r=await fetch('https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js');fs.writeFileSync('pages/hls.min.js',Buffer.from(await r.arrayBuffer()))}catch(e){log.push('hls '+e.message)}
 const UA='Mozilla/5.0 (Linux; Android 12; BRAVIA 4K VH2 Build/STT1.211025.001.Z4; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36';
 const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:960,height:540},userAgent:UA});const p=await c.newPage();p.on('pageerror',e=>log.push('ERROR '+e.message));
 await p.exposeFunction('nxNative',async o=>{const key=(o.method||'GET')+' '+o.url+(o.method==='POST'?' '+(typeof o.data==='string'?o.data:JSON.stringify(o.data)):'');
   try{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';const res={status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')};
   if(buf.length<400000)REC[key]={...res,bin};return res}catch(e){REC[key]={err:String(e.message)};throw e}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 /* imágenes: se guardan unas pocas para que las portadas tengan tamaño real */
 await p.goto('http://localhost:8126/');await p.waitForTimeout(15000);
 const steps=[["go('explore')",9000],["go('search')",2000],["runSearch('one piece')",9000],["runSearch('naruto')",9000],["runSearch('zzqqxxkk')",7000],["go('home')",2000]];
 for(const [js,ms] of steps){try{await p.evaluate(js)}catch(e){log.push(js+' '+e.message)}await p.waitForTimeout(ms)}
 await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
   const q=await SRC.search('one piece');const a=(q||[]).find(x=>x.title.toLowerCase()==='one piece')||(q||[])[0];await openDetail(a.url);await W(9000);
   openEpisodes();await W(4000);const ep=D.eps.find(e=>+e.number===801);askLang(ep);await W(9000);closeLang&&closeLang();
   startPlay(ep,'dub');await W(20000);closeTop();await W(2000);closeTop();await W(1000);closeTop();
   const q2=await SRC.search('black clover');const a2=(q2||[]).find(x=>x.title.toLowerCase()==='black clover')||(q2||[])[0];await openDetail(a2.url);await W(8000);closeTop();
   for(const t of ['lib','set','me','home'])try{go(t);await W(2500)}catch(e){}});
 await p.waitForTimeout(3000);
 fs.writeFileSync('pages/rec.json',JSON.stringify(REC));log.push('grabadas '+Object.keys(REC).length);
 await p.screenshot({path:'pages/home.png'});fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
