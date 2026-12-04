const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(25000)});const buf=Buffer.from(await r.arrayBuffer());return {status:r.status,url:r.url,headers:{},data:buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(5000);
 const out=await p.evaluate(async()=>{const o=[];
   const c1=await AVP.catalog(1);o.push('pag1 '+c1.results.length+' '+JSON.stringify(c1.results[0]).slice(0,300));
   for(const pg of [50,100,150,200,250,300]){const c=await AVP.catalog(pg);o.push('pag'+pg+' '+c.results.length)}
   const {data}=await get(AV+'/media/shingeki-no-kyojin');const sd=await svelteData(data);
   let m=null;walk(sd,n=>{if(isO(n)&&isO(n.media))m=n.media});o.push('media keys '+(m?Object.keys(m).join(','):'none'));
   if(m){const cp={...m};delete cp.episodes;o.push(JSON.stringify(cp).slice(0,3000));o.push('ep0 '+JSON.stringify((m.episodes||[])[0]))}
   return o});
 fs.writeFileSync('pages/sk1.txt',out.join('\n'));console.log(out.join('\n'));await b.close();process.exit(0)})();
