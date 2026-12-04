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
   for(const t of [{title:'One Piece'},{title:'Kimetsu no Yaiba'},{title:'Jujutsu Kaisen'},{title:'Black Clover'},{title:'Ore dake Level Up na Ken'},{title:'Jujutsu Kaisen 2nd Season'},{title:'Naruto: Shippuuden',alt:['Naruto Shippuden']}]){
     const t0=performance.now();let r=null;try{r=await ltFind(t,1200)}catch(e){r=null;res.push('ERR '+e.message)}
     res.push(`ltFind ${t.title}: ${r?(r.p+' · '+r.eps.filter(Boolean).length+' eps'):'no'} (${Math.round(performance.now()-t0)} ms)`)}
   const op=await ltFind({title:'One Piece'},1200);if(op){const sv=await ltServers(op.eps[800]);res.push('servidores 801: '+sv.map(x=>x.server+(SRC.canResolve(x)?'✓':'·web')).join(', '))}
   const q=await SRC.search('one piece');const a=(q||[]).find(x=>/^one piece$/i.test(x.title))||(q||[])[0];await openDetail(a.url);for(let i=0;i<60&&!(D.eps&&D.eps.length>100);i++)await W(500);await W(5000);
   for(const n of [850,880]){const ep=D.eps.find(e=>+e.number===n);let played=0;const t0=performance.now();const onp=()=>{if(!played)played=Math.round(performance.now()-t0)};V.addEventListener('playing',onp);
     startPlay(ep,'dub');for(let i=0;i<120&&!played;i++)await W(500);
     res.push(`EP ${n} Latino: arranca ${played||'NUNCA'} ms · servidores dub: ${(P.servers.dub||[]).map(x=>x.server).join(', ')} · usando ${(P.servers[P.lang]||[])[P.idx]?.server} · diag ${JSON.stringify(P.diag)}`);
     V.removeEventListener('playing',onp);closeTop();await W(1500)}
   return res});
 log.push(...out);fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
