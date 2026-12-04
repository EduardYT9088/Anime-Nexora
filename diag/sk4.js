const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{const b=await chromium.launch({channel:'chrome'});const c=await b.newContext();const p=await c.newPage();
 await c.route(/mp4upload\.com/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.mp4upload.com/'}}));
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);
 const out=await p.evaluate(async()=>{const o=[];const W=ms=>new Promise(r=>setTimeout(r,ms));while(stack.length){try{UPD.must=false}catch(e){}closeTop()}if(!window.Hls)await loadHls().catch(()=>{});
   const dur=async(L)=>{const v=document.createElement('video');v.muted=true;document.body.appendChild(v);const res=[];
     for(const x of L.filter(x=>SRC.canResolve(x)).slice(0,4)){try{const r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('20s')})]);let h=null;
       if(r.mediaType==='hls'){h=new Hls({...(NXL.test(r.streamUrl)&&nxLoader()?{loader:nxLoader()}:{})});h.loadSource(r.streamUrl);h.attachMedia(v)}else v.src=r.streamUrl;
       for(let i=0;i<40&&!(v.duration>0&&isFinite(v.duration));i++)await W(500);res.push(x.server+'='+Math.round(v.duration));try{h&&h.destroy()}catch(e){}v.removeAttribute('src');v.load()}catch(e){res.push(x.server+':'+e.message.slice(0,20))}}
     v.remove();return res.join(' ')};
   for(const [q,eps] of [['one piece',[801,1000]],['kikansha no mahou',[4,1]],['black clover',[170,171,177]],['dandadan',[1]]]){
     const rs=await SRC.search(q);o.push('BUSCAR '+q+': '+rs.slice(0,6).map(r=>r.title+' <'+r.url.split('/').pop()+'>').join(' | '));
     for(const a of rs.filter(r=>/av1/.test(r.url)).slice(0,2)){const d=await SRC.info(a.url);o.push(`  FICHA ${d.title} malId=${d.malId} eps=${d.episodes.length} (${d.episodes[0]&&d.episodes[0].number}..${d.episodes.at(-1)&&d.episodes.at(-1).number}) tipo=${d.type}`);
       if(!d.malId)continue;
       for(const n of eps){if(!d.episodes.some(e=>+e.number===n))continue;
         let data='{}';try{({data}=await get(`https://api.aniskip.com/v2/skip-times/${d.malId}/${n}?types[]=op&types[]=ed&types[]=mixed-op&types[]=mixed-ed&episodeLength=0`,{Accept:'application/json'}))}catch(e){data=JSON.stringify({err:e.message})}
         let j={};try{j=JSON.parse(data)}catch(e){}o.push(`    ep${n} aniskip: `+((j.results||[]).map(r=>r.skipType+' '+Math.round(r.interval.startTime)+'-'+Math.round(r.interval.endTime)+' len'+Math.round(r.episodeLength)).join(' ; ')||('SIN DATOS '+(j.err||''))));
         try{const L=await AVP.episode(AV+'/media/'+a.url.split('/').pop()+'/'+n);o.push('      video sub: '+await dur(L.sub||[]));if((L.dub||[]).length)o.push('      video dub: '+await dur(L.dub))}catch(e){o.push('      video: '+e.message)}}}}
   return o});
 fs.writeFileSync('pages/sk4.txt',out.join('\n'));console.log(out.join('\n'));await b.close();process.exit(0)})();
