/* Verificación con el VIDEO real de la app: la intro de AniSkip cae en el mismo opening en dos episodios distintos del mismo anime */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');const {PNG}=require('pngjs');
fs.mkdirSync('pages/fr',{recursive:true});const T0=Date.now();const lg=(...a)=>console.log(((Date.now()-T0)/1000|0)+'s',...a);
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
const SAMPLE=JSON.parse(fs.readFileSync('diag/sample.json','utf8'));
function hash(buf){const im=PNG.sync.read(buf);const N=16,g=new Float64Array(N*N),c=new Float64Array(N*N);let tot=0;
  for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){const i=(y*im.width+x)*4;const v=.299*im.data[i]+.587*im.data[i+1]+.114*im.data[i+2];const k=Math.min(N-1,y*N/im.height|0)*N+Math.min(N-1,x*N/im.width|0);g[k]+=v;c[k]++;tot+=v}
  for(let k=0;k<N*N;k++)g[k]/=c[k]||1;const mean=tot/(im.width*im.height);const med=[...g].sort((a,b)=>a-b)[N*N>>1];return{bits:[...g].map(v=>v>med?1:0),mean}}
const ham=(a,b)=>a.bits.reduce((s,v,i)=>s+(v!==b.bits[i]),0);
(async()=>{const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:700,height:420}});const p=await c.newPage();
 await c.route(/mp4upload\.com/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.mp4upload.com/'}}));
 await c.route(/vidcache\.net/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.yourupload.com/'}}));
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);
 await p.evaluate(async()=>{while(stack.length){try{UPD.must=false}catch(e){}closeTop()}if(!window.Hls)await loadHls().catch(()=>{});
   const v=document.createElement('video');v.id='vv';v.muted=true;v.style.cssText='position:fixed;left:0;top:0;width:320px;height:180px;z-index:99999;background:#000;object-fit:fill';document.body.appendChild(v);window.__v=v});
 const out=[];
 const load=async(slug,n)=>p.evaluate(async([slug,n])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=window.__v;try{window.__h&&window.__h.destroy()}catch(e){}window.__h=null;v.removeAttribute('src');v.load();
   const L=await AVP.episode(AV+'/media/'+slug+'/'+n);const tried=[];
   for(const lang of ['sub','dub'])for(const x of (L[lang]||[]).filter(x=>SRC.canResolve(x))){let r;try{r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('20 s')})])}catch(e){tried.push(x.server+':'+String(e.message).slice(0,20));continue}
     if(r.mediaType==='hls'){const h=new Hls({...(NXL.test(r.streamUrl)&&nxLoader()?{loader:nxLoader()}:{}),maxBufferLength:8});window.__h=h;h.loadSource(r.streamUrl);h.attachMedia(v)}else v.src=r.streamUrl;
     for(let i=0;i<40&&!(v.duration>0&&isFinite(v.duration)&&v.readyState>=1);i++)await W(500);if(v.duration>60)return{ok:true,dur:v.duration,srv:x.server,lang};tried.push(x.server+':no cargó');try{window.__h&&window.__h.destroy()}catch(e){}window.__h=null}
   return{ok:false,tried}},[slug,n]);
 const seek=async t=>p.evaluate(async t=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=window.__v;v.pause();v.currentTime=t;for(let i=0;i<48&&(v.seeking||v.readyState<2);i++)await W(250);await W(500);return Math.abs(v.currentTime-t)<1.5&&v.readyState>=2},t);
 for(const s of SAMPLE){const res={slug:s.slug,cat:s.cat,eps:[]};lg(s.slug);
   for(const e of s.eps){let r;try{r=await load(s.slug,e.n)}catch(err){r={ok:false,tried:[String(err.message).slice(0,40)]}}if(!r.ok){res.eps.push({n:e.n,err:'sin video ('+(r.tried||[]).join(',')+')'});continue}
     const pts={pre:Math.max(1,e.a-4),i1:e.a+6,i2:e.a+(e.b-e.a)/2,i3:e.b-5,post:e.b+5};const H={};
     for(const [k,t] of Object.entries(pts)){try{if(await seek(t)){const buf=await p.locator('#vv').screenshot();H[k]=hash(buf);if(k==='i2'||k==='post')fs.writeFileSync(`pages/fr/${s.slug}-${e.n}-${k}.png`,buf)}}catch(err){}}
     res.eps.push({n:e.n,a:e.a,b:e.b,len:e.len,dur:Math.round(r.dur),srv:r.srv,lang:r.lang,H})}
   const [x,y]=res.eps;res.d={};if(x&&y&&x.H&&y.H){for(const k of ['pre','i1','i2','i3','post'])if(x.H[k]&&y.H[k])res.d[k]=ham(x.H[k],y.H[k])}
   res.eps.forEach(e=>{if(e.H){for(const k in e.H)e.H[k]=Math.round(e.H[k].mean)}});out.push(res);fs.writeFileSync('pages/verif.json',JSON.stringify(out,null,1))}
 lg('fin');await b.close();process.exit(0)})();
