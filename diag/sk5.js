const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
const UA='Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
(async()=>{
 // página del anime en AnimeOnline vista directo
 try{const r=await fetch('https://ww4.animeonline.ninja/online/haite-kudasai-takemine-san/',{headers:{'User-Agent':UA}});const t=await r.text();
   const nums=[...t.matchAll(/numerando">([^<]*)/g)].map(m=>m[1]);console.log('AO directo',r.status,(t.match(/<title>([^<]*)/)||[])[1],'eps:',nums.join(','));fs.writeFileSync('pages/takemine.html',t)}catch(e){console.log('AO directo error',e.message)}
 const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(25000)});const buf=Buffer.from(await r.arrayBuffer());return {status:r.status,url:r.url,headers:{},data:buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);
 const out=await p.evaluate(async()=>{const o=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   await latLoad();const J=store.get('nx_latx',{});const titles=['Haite Kudasai, Takamine-san',...(J.i||[]).slice(0,45).map(x=>x[0])];
   for(const t of titles){const row={t};try{
     const rs=await SRC.search(baseTitle(t));const a=rs.find(r=>/av1/.test(r.url)&&skel(r.title)===skel(t))||rs.find(r=>/av1/.test(r.url)&&latIdx(r));
     if(!a){row.r='sin resultado en la app';o.push(row);continue}
     const d=await SRC.info(a.url);row.app=d.title+' ('+d.episodes.length+' eps)';row.ix=latIdx(d);
     let f=null;try{f=await njFind(d,d.episodes.length,'k'+Math.random(),baseTitle(d.title))}catch(e){row.err=e.message}
     row.nj=NJLAST;NJLAST='';
     if(f&&f.eps){row.found=(f.lt?'Latanime ':'AnimeOnline ')+f.eps.filter(Boolean).length+' eps';const u=f.eps[0];if(u){try{const sv=await(/latanime\./.test(u)?ltServers(u):njServers(u));row.ep1=sv.length+' servidores'}catch(e){row.ep1='error '+e.message}}else row.ep1='sin ep1'}
     else row.found='NO';
   }catch(e){row.r='error '+e.message}o.push(row)}
   return o});
 const txt=out.map(r=>JSON.stringify(r)).join('\n')+'\nerrores: '+(errs.join(' | ')||0);
 fs.writeFileSync('pages/sk5.txt',txt);console.log(txt);await b.close();process.exit(0)})();
