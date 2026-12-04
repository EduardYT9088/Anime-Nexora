/* Intros medidas por nosotros para los episodios que AniSkip no tiene.
   La intro es el mismo tramo de video (40–165 s) que se repite en dos episodios vecinos del mismo anime: se mide, no se inventa.
   Se usa la app real (index.html) para encontrar los videos, ffmpeg para leer los primeros 8 minutos y det.js para comparar. */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');const {spawn}=require('child_process');const det=require('./det.js');
const OUT=process.env.OUT||'out',BUDGET=(+process.env.MINUTES||300)*60e3,T0=Date.now(),WIN=480;
const lg=(...a)=>console.log(((Date.now()-T0)/1000|0)+'s',...a);const left=()=>BUDGET-(Date.now()-T0);
fs.mkdirSync(OUT+'/i',{recursive:true});
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return d}};
let ST=rd(OUT+'/st.json',{cur:1,done:{},stats:{det:0,no:0,ak:0,chk:0,chkOk:0}});
/* v2: cada intro tiene que aparecer igual contra DOS episodios vecinos; lo medido con la regla anterior se vuelve a medir */
if(ST.ver!==2){ST={ver:2,cur:1,done:{},stats:{det:0,no:0,ak:0,chk:0,chkOk:0}};try{for(const f of fs.readdirSync(OUT+'/i'))fs.unlinkSync(OUT+'/i/'+f)}catch(e){}}ST.stats=ST.stats||{det:0,no:0,ak:0,chk:0,chkOk:0};
const save=()=>{fs.writeFileSync(OUT+'/st.json',JSON.stringify(ST))};
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=p0==='/'?'index.html':path.join('.',p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
function probe(url,ref){return new Promise(r=>{const p=spawn('ffprobe',['-v','error','-headers',`Referer: ${ref}\r\nUser-Agent: ${UA}\r\n`,'-show_entries','format=duration','-of','csv=p=0',url]);let o='';p.stdout.on('data',d=>o+=d);const to=setTimeout(()=>p.kill('SIGKILL'),60000);p.on('close',()=>{clearTimeout(to);r(Math.round(parseFloat(o))||0)})})}
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);await p.evaluate(()=>{while(stack.length){try{UPD.must=false}catch(e){}closeTop()}});
 /* cola: los que pidas, los que están en emisión y luego todo el catálogo poco a poco */
 const want=(process.env.SLUGS||'').split(/[\s,]+/).filter(Boolean);
 const latest=await p.evaluate(async()=>{try{return (await AVP.latest()).map(a=>(a.url.match(/\/media\/([^/?#]+)/)||[])[1]).filter(Boolean)}catch(e){return[]}});
 const queue=[...new Set([...want,...latest])];lg('cola inicial',queue.length);
 const info=slug=>p.evaluate(async slug=>{try{const d=await AVP.info(AV+'/media/'+slug);return{title:d.title,malId:d.malId,type:d.type,eps:(d.episodes||[]).map(e=>+e.number).filter(n=>n>=0)}}catch(e){return null}},slug);
 const aniskip=(id,n)=>p.evaluate(async([id,n])=>{try{const{data}=await get(`https://api.aniskip.com/v2/skip-times/${id}/${n}?types[]=op&types[]=mixed-op&episodeLength=0`,{Accept:'application/json'});const j=JSON.parse(data);return (j.results||[]).map(r=>({a:r.interval.startTime,b:r.interval.endTime,len:r.episodeLength,t:r.skipType}))}catch(e){return /404/.test(e.message)?[]:null}},[id,n]);
 const streams=(slug,n)=>p.evaluate(async([slug,n])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));try{const L=await AVP.episode(AV+'/media/'+slug+'/'+n);const out=[];
   const pref=x=>/voe/i.test(x.server)?0:/filemoon|byse/i.test(x.server)?1:/mp4upload|uqload|stream/i.test(x.server)?2:3;
   for(const x of (L.sub||[]).filter(x=>SRC.canResolve(x)).sort((a,b)=>pref(a)-pref(b))){if(out.length>=2)break;try{const r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('t')})]);
     const ref=nxRef(r.streamUrl)||(()=>{try{const h=new URL(r.streamUrl).hostname;for(const [rx,v] of PXREF)if(rx.test(h))return v}catch(e){}return new URL(r.resolvedFrom||x.url).origin+'/'})();out.push({url:r.streamUrl,ref,srv:x.server})}catch(e){}}return out}catch(e){return[]}},[slug,n]);
 const SIG=new Map();
 async function sigOf(slug,n){const k=slug+'|'+n;if(SIG.has(k))return SIG.get(k);const pr=(async()=>{for(const s of await streams(slug,n)){const h={Referer:s.ref,'User-Agent':UA};const g=await det.sig(s.url,h,WIN);if(g.frames.length>=WIN*det.FPS*0.9){const dur=await probe(s.url,s.ref);return{f:g.frames,dur,srv:s.srv}}}return null})();SIG.set(k,pr);return pr}
 /* catálogo completo en orden (continúa donde quedó la vez anterior) */
 async function more(){if(ST.cur>400)ST.cur=1;const r=await p.evaluate(async pg=>{try{return (await AVP.catalog(pg)).results.map(a=>a.slug).filter(Boolean)}catch(e){return null}},ST.cur);if(r===null)return false;if(!r.length){ST.cur=1;return false}ST.cur++;queue.push(...r);return true}
 const RETRY=21*864e5;let qi=0;
 while(left()>8*60e3){if(qi>=queue.length&&!(await more()))break;const slug=queue[qi++];if(!slug)continue;
   const a=await info(slug);if(!a||!a.malId||!a.eps.length||/pel|movie/i.test(a.type||''))continue;
   const F=OUT+'/i/'+a.malId+'.json';const data=rd(F,{v:1,title:a.title,e:{}});let changed=false;
   const todo=[];for(const n of a.eps){const k=a.malId+'|'+n,d=ST.done[k];if(d&&(d.r!=='no'||Date.now()-d.t<RETRY))continue;todo.push(n)}
   if(!todo.length)continue;lg(`${a.title} (${slug}) · ${todo.length} episodios por revisar`);
   const miss=[];for(const n of todo){const r=await aniskip(a.malId,n);if(r===null)continue;if(r.some(x=>x.t==='op')){ST.done[a.malId+'|'+n]={r:'ak',t:Date.now()};ST.stats.ak++}else miss.push(n)}
   for(const n of miss){if(left()<8*60e3)break;const i=a.eps.indexOf(n);const nb=[a.eps[i+1],a.eps[i-1],a.eps[i+2],a.eps[i-2]].filter(x=>x!=null);
     const A=await sigOf(slug,n);if(!A){ST.done[a.malId+'|'+n]={r:'no',t:Date.now(),w:'sin video'};continue}
     const hits=[];let tried=0;
     for(const m of nb){if(hits.length>=2)break;const B=await sigOf(slug,m);if(!B)continue;tried++;const c=det.common(A.f,B.f,40,165);
       if(c&&c.a1<WIN-2&&c.b1<WIN-2){hits.push({a:c.a0,b:c.a1,with:m});
         /* el vecino con AniSkip sirve de control: si nuestro tramo cae donde AniSkip dice, el método está midiendo bien */
         const ak=await aniskip(a.malId,m);const op=ak&&ak.find(x=>x.t==='op');if(op){ST.stats.chk++;const ok=Math.abs(op.a-c.b0)<=4&&Math.abs(op.b-c.b1)<=6;if(ok)ST.stats.chkOk++;(ST.checks=ST.checks||[]).push({t:a.title,ep:m,nuestro:[c.b0,c.b1],aniskip:[+op.a.toFixed(1),+op.b.toFixed(1)],ok});if(ST.checks.length>400)ST.checks.shift()}}}
     let hit=null;
     if(hits.length>=2){const[x,y]=hits;if(Math.abs(x.a-y.a)<=3&&Math.abs(x.b-y.b)<=4)hit={a:Math.max(x.a,y.a),b:Math.min(x.b,y.b),len:A.dur,with:x.with+' y ep'+y.with}}
     else if(hits.length===1&&tried===1&&a.eps.length<=2)hit={...hits[0],len:A.dur};
     if(hit){data.e[String(n)]={a:hit.a,b:hit.b,len:hit.len};changed=true;ST.done[a.malId+'|'+n]={r:'det',t:Date.now()};ST.stats.det++;lg(`   ep${n}: intro ${hit.a}–${hit.b} s (comparado con ep${hit.with})`)}
     else{ST.done[a.malId+'|'+n]={r:'no',t:Date.now()};ST.stats.no++}}
   if(changed){data.t=Date.now();fs.writeFileSync(F,JSON.stringify(data))}save();
   for(const k of [...SIG.keys()])if(k.startsWith(slug+'|'))SIG.delete(k)}
 save();lg('fin',JSON.stringify(ST.stats));await b.close();process.exit(0)})();
