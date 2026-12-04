/* Auditoría de Saltar intro en TODO el catálogo: catálogo + malId (página de la fuente) + AniList (búsqueda por título como hace la app, y datos por malId) + AniSkip de cada episodio */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');const zlib=require('zlib');
fs.mkdirSync('pages',{recursive:true});const T0=Date.now();const lg=(...a)=>console.log(((Date.now()-T0)/1000|0)+'s',...a);
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
const W=ms=>new Promise(r=>setTimeout(r,ms));
async function pool(items,n,fn){let i=0;const out=new Array(items.length);await Promise.all(Array.from({length:n},async()=>{while(i<items.length){const k=i++;try{out[k]=await fn(items[k],k)}catch(e){out[k]={err:String(e.message||e)}}}}));return out}
async function jget(url,opt={},tries=6){for(let t=0;t<tries;t++){try{const r=await fetch(url,{...opt,signal:AbortSignal.timeout(30000)});if(r.status===429||r.status>=500){const ra=+r.headers.get('retry-after')||0;await W(Math.max(ra*1000,2000*(t+1)));continue}const tx=await r.text();return {status:r.status,j:(()=>{try{return JSON.parse(tx)}catch(e){return null}})()}}catch(e){await W(1500*(t+1))}}return {status:0,j:null}}
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(30000)});const buf=Buffer.from(await r.arrayBuffer());return {status:r.status,url:r.url,headers:{},data:buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(5000);
 /* 1. catálogo completo */
 const cat=await p.evaluate(async()=>{const all=new Map();let pg=1,empty=0;
   while(empty<2&&pg<400){const ps=[pg,pg+1,pg+2,pg+3];pg+=4;const rs=await Promise.all(ps.map(x=>AVP.catalog(x).then(r=>r.results).catch(()=>null)));
     for(const r of rs){if(r&&r.length){empty=0;r.forEach(a=>{if(a.slug&&!all.has(a.slug))all.set(a.slug,{slug:a.slug,title:a.title,type:a.type})})}else empty++}}
   return [...all.values()]});
 lg('catálogo',cat.length);
 /* 2. ficha de cada anime en la fuente: malId, tipo, episodios */
 const med=await p.evaluate(async(list)=>{const out=[];let i=0;
   await Promise.all(Array.from({length:6},async()=>{while(i<list.length){const a=list[i++];
     for(let t=0;t<3;t++){try{const{data}=await get(AV+'/media/'+a.slug);const sd=await svelteData(data);let m=null;walk(sd,n=>{if(!m&&isO(n)&&isO(n.media)&&n.media.slug)m=n.media});
       if(!m)throw new Error('sin datos');out.push({slug:a.slug,title:m.title,malId:m.malId||null,cat:(m.category&&m.category.name)||a.type,catMal:m.category&&m.category.malId,count:m.episodesCount,runtime:m.runtime,status:m.status,start:m.startDate,eps:(m.episodes||[]).map(e=>Number(e.number))});break}
       catch(e){if(t===2)out.push({slug:a.slug,title:a.title,err:String(e.message||e)});await new Promise(r=>setTimeout(r,1500))}}}}));
   return out},cat);
 lg('fichas',med.length,'con malId',med.filter(x=>x.malId).length);
 await b.close();
 /* 3. lo que hace la app hoy: AniList Media(search:título){idMal} (en lotes con alias) */
 const AL='https://graphql.anilist.co';const H={'Content-Type':'application/json',Accept:'application/json'};
 const bat=(arr,n)=>{const o=[];for(let i=0;i<arr.length;i+=n)o.push(arr.slice(i,i+n));return o};
 const okm=med.filter(x=>!x.err);
 for(const g of bat(okm,15)){const q='query{'+g.map((x,k)=>`a${k}:Media(search:${JSON.stringify(x.title)},type:ANIME){idMal}`).join(' ')+'}';
   const r=await jget(AL,{method:'POST',headers:H,body:JSON.stringify({query:q})});const d=r.j&&r.j.data||{};g.forEach((x,k)=>{x.appMal=d['a'+k]?d['a'+k].idMal:null});await W(2200)}
 lg('anilist búsqueda listo');
 /* 4. datos reales por malId: formato, episodios, duración */
 const ids=[...new Set(okm.map(x=>x.malId).filter(Boolean))];const ALD={};
 for(const g of bat(ids,25)){const q='query{'+g.map((id,k)=>`a${k}:Media(idMal:${+id},type:ANIME){idMal format episodes duration title{romaji}}`).join(' ')+'}';
   const r=await jget(AL,{method:'POST',headers:H,body:JSON.stringify({query:q})});const d=r.j&&r.j.data||{};g.forEach((id,k)=>{if(d['a'+k])ALD[id]=d['a'+k]});await W(2200)}
 lg('anilist datos',Object.keys(ALD).length);
 /* 5. AniSkip de cada episodio */
 const jobs=[];okm.forEach(x=>{if(x.malId)[...new Set(x.eps)].forEach(n=>jobs.push([x.malId,n]))});lg('episodios a consultar',jobs.length);
 const SK={};let done=0;
 await pool(jobs,8,async([id,n])=>{const r=await jget(`https://api.aniskip.com/v2/skip-times/${id}/${n}?types[]=op&types[]=ed&types[]=mixed-op&types[]=mixed-ed&types[]=recap&episodeLength=0`,{headers:{Accept:'application/json'}});
   SK[id+'|'+n]=r.j?{f:!!r.j.found,r:(r.j.results||[]).map(z=>({t:z.skipType,a:z.interval&&z.interval.startTime,b:z.interval&&z.interval.endTime,len:z.episodeLength,id:z.skipId}))}:{e:r.status};
   if(++done%2000===0)lg('aniskip',done)});
 lg('aniskip listo');
 fs.writeFileSync('pages/sk.json.gz',zlib.gzipSync(JSON.stringify({med,ALD,SK})));
 const nf=Object.values(SK).filter(v=>v.f).length,ne=Object.values(SK).filter(v=>v.e!==undefined).length;
 fs.writeFileSync('pages/resumen.txt',`animes ${cat.length}\nfichas ok ${okm.length}\ncon malId ${okm.filter(x=>x.malId).length}\nepisodios ${jobs.length}\ncon datos aniskip ${nf}\nerrores aniskip ${ne}\n`);
 lg('fin');process.exit(0)})();
