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
   {const d=await one('kimi wa kanata',null);if(d){const sn=seasonN(d.title)||1;o.push('Kimi wa Kanata: tipo '+d.type+' año '+d.year+' eps '+d.episodes.length+' · índice '+JSON.stringify(await ltFromIndex(d,sn,'lat'))+' · entrada '+JSON.stringify(LTX.find(e=>e.sl==='mas-alla-de-ti-latino')));
     try{const r=await get(LTB+'/anime/mas-alla-de-ti-latino',{Referer:LTB+'/'});o.push('  eps en la página: '+ltEps(r.data).length+' · enlaces ver: '+(r.data.match(/\/ver\/[^"]+/g)||[]).slice(0,3).join(' '))}catch(e){o.push('  '+e.message)}}}
   // muestra de la lista de Latanime: ¿la app lo encuentra desde su propio título?
   const J=store.get('nx_ltx',{});const sample=(J.i||[]).filter(s=>J.t[s]&&J.t[s][1]&&J.t[s][2]>=2015).filter((_,i)=>i%17===0).slice(0,50);
   let ok=0,tag=0,tot=0;const bad=[];
   for(const sl of sample){const [en,ro]=J.t[sl];try{const d=await one(ro,null);if(!d){bad.push(sl+' (no está en la app)');continue}
       const same=[ro,en,sl.replace(/-(latino|castellano)$/,'').replace(/-/g,' ')].some(x=>{const a=ltKey(d.title),b=ltKey(x);return a===b||ltSim(a,b)>=.8||(a.length>=10&&b.length>=10&&(a.startsWith(b)||b.startsWith(a)))});if(!same){bad.push(sl+' (la app dio '+d.title+')');continue}
       tot++;delete LTC[String(d.title).toLowerCase().trim()];const f=await ltFind(d,d.episodes.length);if(f&&f.eps)ok++;else bad.push(sl+' NO ← '+d.title+' ('+d.episodes.length+')');if(latIdx(d))tag++}catch(e){bad.push(sl+' error '+e.message)}}
   o.push(`muestra: ${tot} animes de la app con Latino en Latanime → encontrados ${ok}, con etiqueta LAT ${tag}`);o.push(...bad.map(x=>'  · '+x));
   return o});
 out.push('errores: '+(errs.join(' | ')||0));fs.writeFileSync('pages/sk7.txt',out.join('\n'));console.log(out.join('\n'));await b.close();process.exit(0)})();
