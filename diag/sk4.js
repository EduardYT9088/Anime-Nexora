/* One Piece: ¿dónde empieza de verdad la intro? AniSkip de varios episodios + imágenes de los primeros segundos (sub y Latino) comparadas entre episodios */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');const {PNG}=require('pngjs');
fs.mkdirSync('pages/fr',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
function hash(buf){const im=PNG.sync.read(buf);const N=16,g=new Float64Array(N*N),c=new Float64Array(N*N);let tot=0;
  for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){const i=(y*im.width+x)*4;const v=.299*im.data[i]+.587*im.data[i+1]+.114*im.data[i+2];const k=Math.min(N-1,y*N/im.height|0)*N+Math.min(N-1,x*N/im.width|0);g[k]+=v;c[k]++;tot+=v}
  for(let k=0;k<N*N;k++)g[k]/=c[k]||1;const med=[...g].sort((a,b)=>a-b)[N*N>>1];return{b:[...g].map(v=>v>med?1:0),m:Math.round(tot/(im.width*im.height))}}
const ham=(a,b)=>a.b.reduce((s,v,i)=>s+(v!==b.b[i]),0);
(async()=>{const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:700,height:420}});const p=await c.newPage();
 await c.route(/mp4upload\.com/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.mp4upload.com/'}}));
 await c.route(/uqload\./,r=>{const h={...r.request().headers(),referer:'https://uqload.vc/'};delete h.origin;return r.continue({headers:h})});
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);const o=[];
 o.push(...await p.evaluate(async()=>{const o=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}if(!window.Hls)await loadHls().catch(()=>{});
   for(const n of [1,100,500,780,790,795,800,801,802,803,805,810,850,900,1000,1050,1100,1150,1170]){let t='';try{const{data}=await get(`https://api.aniskip.com/v2/skip-times/21/${n}?types[]=op&types[]=ed&types[]=mixed-op&types[]=mixed-ed&types[]=recap&episodeLength=0`,{Accept:'application/json'});t=(JSON.parse(data).results||[]).map(r=>r.skipType+' '+r.interval.startTime.toFixed(1)+'-'+r.interval.endTime.toFixed(1)+' len'+Math.round(r.episodeLength)).join(' ; ')}catch(e){t='SIN DATOS ('+e.message.slice(-3)+')'}o.push('AniSkip One Piece ep'+n+': '+t)}
   const v=document.createElement('video');v.id='vv';v.muted=true;v.style.cssText='position:fixed;left:0;top:0;width:320px;height:180px;z-index:99999;background:#000;object-fit:fill';document.body.appendChild(v);
   await openDetail(AV+'/media/one-piece');await new Promise(r=>setTimeout(r,3000));return o}));
 const load=(n,lang)=>p.evaluate(async([n,lang])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById('vv');try{window.__h&&window.__h.destroy()}catch(e){}window.__h=null;v.removeAttribute('src');v.load();
   const ep=D.eps.find(e=>+e.number===n);const s=await epFull(ep.url,lang==='dub');if(lang==='dub'&&!(s.dub||[]).length){try{s.dub=await njDub(ep)||[]}catch(e){}}
   for(const x of (s[lang]||[]).filter(x=>SRC.canResolve(x))){let r;try{r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('20 s')})])}catch(e){continue}
     if(r.mediaType==='hls'){const h=new Hls({...(NXL.test(r.streamUrl)&&nxLoader()?{loader:nxLoader()}:{}),maxBufferLength:6});window.__h=h;h.loadSource(r.streamUrl);h.attachMedia(v)}else v.src=r.streamUrl;
     for(let i=0;i<40&&!(v.duration>0&&isFinite(v.duration)&&v.readyState>=1);i++)await W(500);if(v.duration>60)return{ok:true,dur:Math.round(v.duration),srv:x.server}}return{ok:false}},[n,lang]);
 const grab=async(t,name)=>{const ok=await p.evaluate(async t=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById('vv');v.pause();v.currentTime=t;for(let i=0;i<48&&(v.seeking||v.readyState<2);i++)await W(250);await W(350);return v.readyState>=2},t);if(!ok)return null;const buf=await p.locator('#vv').screenshot();if(name)fs.writeFileSync('pages/fr/'+name+'.png',buf);return hash(buf)};
 const T=[0,0.5,1,1.5,2,2.5,3,4,5,8,15,30,60,85,88,90,92,95];const F={};
 for(const [n,lang] of [[801,'sub'],[802,'sub'],[801,'dub'],[1000,'sub'],[1001,'sub']]){const r=await load(n,lang);if(!r.ok){o.push(`${n} ${lang}: sin video`);continue}F[n+lang]={dur:r.dur,h:{}};
   for(const t of T)F[n+lang].h[t]=await grab(t,`op${n}${lang}-${t}`);o.push(`${n} ${lang} (${r.srv}, ${r.dur}s) brillo por segundo: `+T.map(t=>t+'s:'+(F[n+lang].h[t]?F[n+lang].h[t].m:'?')).join(' '))}
 const cmp=(x,y)=>{if(!F[x]||!F[y])return;o.push(`igualdad ${x} vs ${y} (0 = idénticos, >60 = distintos): `+T.map(t=>t+'s:'+(F[x].h[t]&&F[y].h[t]?ham(F[x].h[t],F[y].h[t]):'?')).join(' '))};
 cmp('801sub','802sub');cmp('801sub','801dub');cmp('1000sub','1001sub');
 fs.writeFileSync('pages/sk4.txt',o.join('\n'));console.log(o.join('\n'));await b.close();process.exit(0)})();
