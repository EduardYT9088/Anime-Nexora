/* 1) Black Clover en otras fuentes  2) desfase entre la copia subtitulada y la Latino (¿la intro cae en el mismo segundo?) */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');const {PNG}=require('pngjs');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
function hash(buf){const im=PNG.sync.read(buf);const N=16,g=new Float64Array(N*N),c=new Float64Array(N*N);
  for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){const i=(y*im.width+x)*4;const v=.299*im.data[i]+.587*im.data[i+1]+.114*im.data[i+2];const k=Math.min(N-1,y*N/im.height|0)*N+Math.min(N-1,x*N/im.width|0);g[k]+=v;c[k]++}
  for(let k=0;k<N*N;k++)g[k]/=c[k]||1;const med=[...g].sort((a,b)=>a-b)[N*N>>1];return [...g].map(v=>v>med?1:0)}
const ham=(a,b)=>a.reduce((s,v,i)=>s+(v!==b[i]),0);
(async()=>{const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:700,height:420}});const p=await c.newPage();
 await c.route(/mp4upload\.com/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.mp4upload.com/'}}));
 await c.route(/vidcache\.net/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.yourupload.com/'}}));
 await c.route(/uqload\./,r=>{const h={...r.request().headers(),referer:'https://uqload.vc/'};delete h.origin;return r.continue({headers:h})});
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);const o=[];
 o.push(...await p.evaluate(async()=>{const o=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}if(!window.Hls)await loadHls().catch(()=>{});
   for(const u of ['https://tioanime.com/anime/black-clover-tv','https://www3.animeflv.net/anime/black-clover-tv','https://animeav1.com/media/black-clover']){try{const d=await SRC.info(u);o.push(`${u} → ${d.title} eps=${d.episodes.length} (${d.episodes[0]&&d.episodes[0].number}..${d.episodes.at(-1)&&d.episodes.at(-1).number})`)}catch(e){o.push(u+' → '+e.message)}}
   const v=document.createElement('video');v.id='vv';v.muted=true;v.style.cssText='position:fixed;left:0;top:0;width:320px;height:180px;z-index:99999;background:#000;object-fit:fill';document.body.appendChild(v);return o}));
 const load=(slug,n,lang)=>p.evaluate(async([slug,n,lang])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById('vv');try{window.__h&&window.__h.destroy()}catch(e){}window.__h=null;v.removeAttribute('src');v.load();
   if(D.url!==AV+'/media/'+slug){await openDetail(AV+'/media/'+slug);await W(3000)}const ep=D.eps.find(e=>+e.number===n);const s=await epFull(ep.url,lang==='dub');if(lang==='dub'&&!(s.dub||[]).length){try{const more=await njDub(ep);s.dub=more||[]}catch(e){}}
   const tried=[];for(const x of (s[lang]||[]).filter(x=>SRC.canResolve(x))){let r;try{r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('20 s')})])}catch(e){tried.push(x.server+':'+e.message.slice(0,15));continue}
     if(r.mediaType==='hls'){const h=new Hls({...(NXL.test(r.streamUrl)&&nxLoader()?{loader:nxLoader()}:{}),maxBufferLength:6});window.__h=h;h.loadSource(r.streamUrl);h.attachMedia(v)}else v.src=r.streamUrl;
     for(let i=0;i<40&&!(v.duration>0&&isFinite(v.duration)&&v.readyState>=1);i++)await W(500);if(v.duration>60)return{ok:true,dur:Math.round(v.duration),srv:x.server};tried.push(x.server+':no cargó')}
   return{ok:false,tried}},[slug,n,lang]);
 const grab=async t=>{const ok=await p.evaluate(async t=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById('vv');v.pause();v.currentTime=t;for(let i=0;i<48&&(v.seeking||v.readyState<2);i++)await W(250);await W(350);return v.readyState>=2},t);return ok?hash(await p.locator('#vv').screenshot()):null};
 for(const [slug,n] of [['one-piece',801],['dandadan',1],['black-clover',100],['kimetsu-no-yaiba',5],['jujutsu-kaisen',3],['shingeki-no-kyojin',5]]){
   const S=await load(slug,n,'sub');if(!S.ok){o.push(`${slug} ${n}: sin sub ${S.tried}`);continue}const ref={};for(const t of [45,75,300,600])ref[t]=await grab(t);
   const Dd=await load(slug,n,'dub');if(!Dd.ok){o.push(`${slug} ${n}: sub ${S.dur}s (${S.srv}) · sin Latino ${(Dd.tried||[]).join(',')}`);continue}
   const res=[];for(const t of [45,75,300,600]){if(!ref[t])continue;let best=null;for(let d=-25;d<=25;d+=1){const h=await grab(t+d);if(!h)continue;const x=ham(ref[t],h);if(!best||x<best.x)best={d,x}}res.push(`t${t}:${best?best.d+'s('+best.x+')':'?'}`)}
   o.push(`${slug} ${n}: sub ${S.dur}s (${S.srv}) · Latino ${Dd.dur}s (${Dd.srv}) · desfase Latino-sub: ${res.join(' ')}`);console.log(o.at(-1))}
 fs.writeFileSync('pages/sk4.txt',o.join('\n'));console.log(o.join('\n'));await b.close();process.exit(0)})();
