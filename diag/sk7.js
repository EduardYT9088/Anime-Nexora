const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type','text/html');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:412,height:900}});
 await p.exposeFunction('nxNative',async o=>{for(let k=0;k<3;k++){const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(25000)});if(r.status===429&&k<2){await new Promise(x=>setTimeout(x,6000));continue}const buf=Buffer.from(await r.arrayBuffer());return {status:r.status,url:r.url,headers:{},data:buf.toString('utf8')}}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8126/');await p.waitForTimeout(7000);
 const out=await p.evaluate(async()=>{const o=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   LTX=null;store.set('nx_ltx',null);await ltLoad();ltkBuild();o.push('lista: '+LTX.length+' · con nombres '+LTX.filter(e=>e.nm.length).length);
   const S=ms=>new Promise(r=>setTimeout(r,ms));
   const one=async(q,re)=>{let r=[];for(let k=0;k<3&&!r.length;k++){try{r=await SRC.search(q)}catch(e){await S(5000)}}const a=r.find(x=>/av1/.test(x.url)&&(!re||re.test(x.url)));if(!a)return null;await S(800);return await SRC.info(a.url)};
   const chk=async(d,lg)=>{const f=await ltFind(d,d.episodes.length,lg);return f&&f.eps?f.eps.filter(Boolean).length+' eps ('+f.p.split('/').pop()+')':'no'};
   for(const [q,re] of [['ore dake level up',/ore-dake-level-up-na-ken$/],['kaijuu 8',/kaijuu-8-gou$/],['kimi wa kanata',null],['spy x family',/spy-x-family$/]]){try{const d=await one(q,re);if(!d){o.push(q+' sin resultado');continue}
     D.data=d;D.eps=d.episodes;D.url=d.url;const f=await ltFind(d,d.episodes.length,'cas');const fl=await ltFind(d,d.episodes.length,'lat');let sv='-';if(f&&f.eps[0]){try{sv=(await ltServers(f.eps[0])).map(x=>x.server).join(',')}catch(e){sv='error '+e.message}}
     o.push(`${d.title} (${d.episodes.length}) → España: ${f?f.eps.filter(Boolean).length+' eps ('+f.p.split('/').pop()+') · servidores ep1: '+sv:'no'} · Latino: ${fl?fl.eps.filter(Boolean).length+' eps':'no'} · hasCas ${await hasCas()}`)}catch(e){o.push(q+' error '+e.message)}}
   return o});
 out.push('errores: '+(errs.join(' | ')||0));fs.writeFileSync('pages/sk7.txt',out.join('\n'));console.log(out.join('\n'));await b.close();process.exit(0)})();
