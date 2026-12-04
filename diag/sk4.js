const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(25000)});const buf=Buffer.from(await r.arrayBuffer());return {status:r.status,url:r.url,headers:{},data:buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);
 const out=await p.evaluate(async()=>{const o=[];const W=ms=>new Promise(r=>setTimeout(r,ms));while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   const lat=await MCP.latest().catch(e=>[]);o.push('MC recientes: '+lat.slice(0,25).map(a=>a.title+' '+a.epNum).join(' | '));
   const all=await latestAll();o.push('Inicio recientes: '+all.slice(0,40).map(a=>a.title+' '+a.epNum+'('+(a.provider||'')+')').join(' | '));
   const rs=await MCP.search('black clover');o.push('MC buscar: '+rs.map(r=>r.title+' <'+r.url+'>').join(' | '));
   const mc=rs.find(r=>/black clover$/i.test(r.title.trim())||/black-clover$/.test(r.url))||rs[0];
   if(mc){cache.set(mc.url,mc);const d0=await MCP.info(mc.url).catch(e=>({episodes:[],err:e.message}));o.push('MC ficha: '+mc.url+' eps '+(d0.episodes||[]).length+' '+(d0.err||''));
     for(const h of [{epHint:179},{ep:177},{epHint:50},{}]){await openDetail(mc.url,h);await W(4500);o.push(`abrir ${JSON.stringify(h)} → ${D.url} · ${D.data&&D.data.title} · ${D.eps.length} eps · opts ${JSON.stringify(D.opts)}`);while(stack.length)closeTop();await W(500)}}
   return o});
 fs.writeFileSync('pages/sk4.txt',out.join('\n'));console.log(out.join('\n'));await b.close();process.exit(0)})();
