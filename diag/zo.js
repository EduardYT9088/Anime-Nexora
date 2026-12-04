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
   const q=[...(await SRC.search('shuumatsu no valkyrie')),...(await SRC.search('Shuumatsu no Walküre II'))];res.push('resultados: '+q.map(x=>x.title).join(' | '));
   const seen=new Set();for(const t of q.filter(x=>/^shuumatsu no (walk|valk)/i.test(x.title)&&!seen.has(x.url)&&seen.add(x.url)).slice(0,3)){cache.set(t.url,t);await openDetail(t.url);for(let i=0;i<40&&!(D.eps&&D.eps.length);i++)await W(500);await W(3000);
     await ltLoad();const f=await ltFind(D.data,D.eps.length);res.push(`${t.title} (${D.eps.length} eps): Latanime ${f?f.p+' · '+f.eps.filter(Boolean).length+' eps · ep13='+(f.eps[12]||'').split('/').pop():'no'}`);
     for(const en of [1,27]){const ep=D.eps.find(e=>+e.number===en);if(ep){const d=await ltDub(ep).catch(e=>'ERR '+e.message);res.push('   ep '+en+' Latino: '+(Array.isArray(d)?d.map(x=>x.server).join(', '):d));
       if(Array.isArray(d))for(const x of d){if(!SRC.canResolve(x)){res.push('      '+x.server+': web '+hostOf(x.url));continue}try{const r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('20 s')})]);res.push('      '+x.server+': OK '+r.mediaType+' '+String(r.streamUrl).slice(0,60))}catch(e){res.push('      '+x.server+' ('+hostOf(x.url)+'): FALLA '+e.message)}}
       let played=0;const t0=performance.now();const onp=()=>{if(!played)played=Math.round(performance.now()-t0)};V.addEventListener('playing',onp);startPlay(ep,'dub');for(let i=0;i<60&&!played;i++)await W(500);
       res.push(`   reproduce en ${P.lang}: ${played||'NO'} ms · ${(P.servers[P.lang]||[])[P.idx]?.server}`);V.removeEventListener('playing',onp);closeTop();await W(1000)}}
     closeTop();await W(800)}
   return res});
 log.push(...out);fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
