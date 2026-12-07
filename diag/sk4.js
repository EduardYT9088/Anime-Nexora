const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(25000)});const buf=Buffer.from(await r.arrayBuffer());return {status:r.status,url:r.url,headers:{},data:buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);
 const out=await p.evaluate(async()=>{const o=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   for(const q of ['isekai de cheat skill','kimetsu no yaiba','black clover']){const rs=await SRC.search(q);const a=rs.find(r=>/av1/.test(r.url));if(!a){o.push(q+': sin resultado');continue}
     const d=await SRC.info(a.url);const t0=Date.now();const r=await ltFind(d,d.episodes.length).catch(e=>({err:e.message}));
     o.push(`${d.title} (mal ${d.malId}, ${d.episodes.length} eps) → ${r&&r.p?r.p+' · '+r.eps.filter(Boolean).length+' eps en Latino':'NO '+JSON.stringify(r)} (${Date.now()-t0} ms)`)}
   return o});
 out.push('errores: '+(errs.join(' | ')||0));
 fs.writeFileSync('pages/sk4.txt',out.join('\n'));console.log(out.join('\n'));await b.close();process.exit(0)})();
