const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});const log=[];
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{
 const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:900,height:420}});const p=await c.newPage();p.on('pageerror',e=>log.push('ERROR '+e.message));
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(5000);
 const out=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const res=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   for(const u of ['https://uqload.cx/embed-se3c7fae0ars.html','https://uqload.cx/embed-ufkom3kp9e6k.html','https://uqload.com/embed-nwaixg8dg7v1.html']){try{res.push('rUq '+u.slice(-22)+' → '+(await rUq(u)).slice(0,90))}catch(e){res.push('rUq '+u.slice(-22)+' FALLA '+e.message)}}
   for(const [qq,eps] of [['one piece',[802]]]){
   const q=await SRC.search(qq);const a=(q||[]).find(x=>x.title.toLowerCase()===qq)||(q||[])[0];cache.set(a.url,a);await openDetail(a.url);for(let i=0;i<60&&!(D.eps&&D.eps.length);i++)await W(500);await W(3000);
   for(const n of eps){const ep=D.eps.find(e=>+e.number===n);if(!ep){res.push('sin ep '+n);continue}let played=0;const t0=performance.now();const onp=()=>{if(!played)played=Math.round(performance.now()-t0)};V.addEventListener('playing',onp);
     P.skip=new Set();window.__only='uqload';const oR=SRC.resolve;SRC.resolve=urls=>oR(urls.filter(x=>/uqload/i.test(x)).length?urls.filter(x=>/uqload/i.test(x)):urls);startPlay(ep,'dub');for(let i=0;i<90&&!played;i++)await W(500);await W(25000);
     res.push(`${a.title} EP ${n}: arranca ${played||'NUNCA'} ms · modo ${P.mode} · ${(P.servers[P.lang]||[])[P.idx]?.server} · idioma ${P.lang} · t=${V.currentTime.toFixed(1)} · diag ${JSON.stringify(P.diag).slice(0,200)}`);
     V.removeEventListener('playing',onp);closeTop();await W(1500)}
   while(stack.length)closeTop()}
   return res});
 log.push(...out);fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
