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
   const q=await SRC.search('one piece');const a=(q||[]).find(x=>x.title.toLowerCase()==='one piece')||(q||[])[0];await openDetail(a.url);for(let i=0;i<60&&!(D.eps&&D.eps.length>5);i++)await W(500);await W(4000);
   res.push('D.eps '+D.eps.length+' frBase '+D.frBase);
   try{const f=await njFind(D.data,D.eps.length,D.url,D.frBase);res.push('njFind: '+(f?('lt='+!!f.lt+' p='+f.p+' eps='+f.eps.length+' e1000='+f.eps[999]+' e801='+f.eps[800]):'null')+' NJLAST '+NJLAST)}catch(e){res.push('njFind ERR '+e.message)}
   for(const n of [1000,801]){const ep=D.eps.find(e=>+e.number===n);
     try{const t0=performance.now();const d=await njDub(ep,true);await W(8000);res.push(`njDub ${n}: ${d.length} servidores (${Math.round(performance.now()-t0)} ms): ${d.map(x=>x.server).join(', ')}`)}catch(e){res.push(`njDub ${n} ERR ${e.message}`)}
     try{const lt=await ltDub(ep);res.push(`ltDub ${n}: ${lt.length}`)}catch(e){res.push('ltDub ERR '+e.message)}}
   const k=Object.keys(NJC);res.push('NJC '+JSON.stringify(k.map(x=>[x,!!NJC[x].lt,(NJC[x].eps||[]).length])));
   return res});
 log.push(...out);fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
