/* 1) servidor lento simulado (cada conexión limitada y a veces 3 veces más lenta): con y sin trozos por adelantado
   2) la app real con One Piece (ZOPlayer y Filemoon) para ver que todo sigue funcionando */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});const log=[];
let conns=0,maxc=0,seq=0;
http.createServer(async(q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);
  if(!fs.existsSync(f)){s.statusCode=404;return s.end()}
  const ext=path.extname(f);s.setHeader('Access-Control-Allow-Origin','*');
  s.setHeader('Content-Type',{'.html':'text/html','.m3u8':'application/vnd.apple.mpegurl','.ts':'video/mp2t'}[ext]||'application/javascript');
  const buf=fs.readFileSync(f);if(ext!=='.ts'){return s.end(buf)}
  conns++;maxc=Math.max(maxc,conns);const n=seq++;const rate=(n%4===2?17:50)*1024;/* KB/s por conexión; 1 de cada 4 trozos muy lento */
  for(let i=0;i<buf.length;i+=rate/10){s.write(buf.subarray(i,Math.min(buf.length,i+rate/10)));await new Promise(r=>setTimeout(r,100))}
  s.end();conns--}).listen(8126);
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 for(const mode of []){
  seq=0;maxc=0;const c=await b.newContext({viewport:{width:900,height:420}});const p=await c.newPage();p.on('pageerror',e=>log.push('ERROR '+e.message));
  await p.addInitScript(()=>{const NHm={request:async o=>({status:200,data:'',url:o.url})};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,Plugins:{CapacitorHttp:NHm}}});
  await p.goto('http://localhost:8126/');await p.waitForTimeout(4000);
  const r=await p.evaluate(async mode=>{const W=ms=>new Promise(r=>setTimeout(r,ms));while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
    if(mode==='sin-adelanto')window.pfLoader=()=>null;
    P.servers={dub:[],sub:[]};P.list=[{number:1,url:'x'}];P.ep=P.list[0];P.lang='sub';document.getElementById('player').classList.add('on');stack.push('player');
    let waits=0,stall=0,ws=0,first=0;const t0=performance.now();V.muted=true;
    V.addEventListener('waiting',()=>{if(V.currentTime>0.5){waits++;ws=performance.now()}});V.addEventListener('playing',()=>{if(!first)first=performance.now()-t0;if(ws){stall+=performance.now()-ws;ws=0}});
    const tk=++P.tk;attach(location.origin+'/hls/v.m3u8','hls',tk);await W(75000);if(ws)stall+=performance.now()-ws;
    return {arranque:Math.round(first),pausas:waits,tiempoPausado:Math.round(stall/1000)+' s',visto:V.currentTime.toFixed(1)+' s'}},mode);
  log.push(mode+': '+JSON.stringify(r)+' conexiones a la vez (máx) '+maxc);await c.close()}
 fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));
 /* 2) servidores reales */
 const c=await b.newContext({viewport:{width:900,height:420}});const p=await c.newPage();p.on('pageerror',e=>log.push('ERROR '+e.message));
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(5000);
 const out=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const res=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   const q=await SRC.search('one piece');const op=(q||[]).find(x=>/^one piece$/i.test(x.title))||(q||[])[0];await openDetail(op.url);for(let i=0;i<60&&!(D.eps&&D.eps.length>100);i++)await W(500);await W(6000);
   for(const [n,lang] of [[801,'dub'],[1000,'dub'],[1100,'sub'],[50,'sub'],[1,'sub']]){let cod=[];const oa=window.attach;window.attach=(...a)=>{const r=oa(...a);setTimeout(()=>{try{if(P.hls){cod.push('niveles:'+P.hls.levels.map(l=>(l.height||'?')+'p '+(l.videoCodec||l.codecSet||'?')).join(', '));P.hls.on(Hls.Events.BUFFER_CODECS,(e,d)=>cod.push('buffer:'+JSON.stringify(Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v.codec||v.container])))))}else cod.push('mp4 '+String(a[0]).slice(0,60))}catch(x){}},3000);return r};const ep=D.eps.find(e=>+e.number===n);if(!ep)continue;let played=0;const t0=performance.now();const onp=()=>{if(!played)played=Math.round(performance.now()-t0)};V.addEventListener('playing',onp);
     startPlay(ep,lang);for(let i=0;i<90&&!played;i++)await W(500);await W(20000);
     res.push(`EP ${n} ${lang}: arranca ${played||'NUNCA'} ms, a los 20 s va en ${V.currentTime.toFixed(1)} s, servidor ${hostOf((P.servers[P.lang]||[])[P.idx]?.url||'')}, trozos ${PF.size}, codecs ${JSON.stringify(cod)}, HW ${JSON.stringify(HW)}, diag ${JSON.stringify(P.diag)}`);
     V.removeEventListener('playing',onp);window.attach=oa;closeTop();await W(1500)}
   return res});
 log.push(...out);fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
