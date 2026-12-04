/* mide cuánto tarda la app real en empezar a reproducir (cada paso y cada petición) */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{
 const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:900,height:420}});const p=await c.newPage();const log=[];const T0=Date.now();
 p.on('pageerror',e=>log.push('ERROR '+e.message));
 const reqs=[];
 await p.exposeFunction('nxNative',async o=>{const t=Date.now();try{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';reqs.push({ms:Date.now()-t,st:r.status,u:o.url.slice(0,110),at:t-T0});
   return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}}catch(e){reqs.push({ms:Date.now()-t,st:'FALLO '+e.message,u:o.url.slice(0,110),at:t-T0});throw e}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);
 const out=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const res=[];
   while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   /* se abre One Piece como lo haría el usuario */
   const q=await SRC.search('one piece');const op=(q||[]).find(x=>/^one piece$/i.test(x.title))||(q||[])[0];res.push('anime '+(op&&op.title)+' '+(op&&op.url));
   const t1=performance.now();await openDetail(op.url);for(let i=0;i<60&&!(D.eps&&D.eps.length>100);i++)await W(500);res.push('detalle '+Math.round(performance.now()-t1)+' ms, episodios '+D.eps.length);
   await W(8000);
   const oE=window.epFull,oR=SRC.resolve.bind(SRC),oA=window.attach;let mark={};
   window.epFull=async(...a)=>{const t=performance.now();try{return await oE(...a)}finally{mark.ep=Math.round(performance.now()-t)}};
   SRC.resolve=async u=>{const t=performance.now();try{const r=await oR(u);mark.win=hostOf(r.resolvedFrom);return r}finally{mark.res=(mark.res||[]).concat(Math.round(performance.now()-t))}};
   window.attach=(...a)=>{mark.att=Math.round(performance.now()-mark.t0);mark.type=a[1];return oA(...a)};
   for(const [n,lang] of [[801,'dub'],[802,'dub'],[1000,'dub'],[1100,'sub'],[50,'sub']]){
     const ep=D.eps.find(e=>+e.number===n);if(!ep){res.push('sin ep '+n);continue}
     mark={t0:performance.now()};let played=0;const onp=()=>{if(!played)played=Math.round(performance.now()-mark.t0)};V.addEventListener('playing',onp);
     startPlay(ep,lang);for(let i=0;i<120&&!played;i++)await W(500);
     res.push(`EP ${n} ${lang}: reproduce a los ${played||'NUNCA (60s)'} ms | servidores ${mark.ep} ms | extraer ${JSON.stringify(mark.res)} ms | ganó ${mark.win} (${mark.type}) | attach ${mark.att} ms | modo ${P.mode} | diag ${JSON.stringify(P.diag)}`);
     V.removeEventListener('playing',onp);closeTop();await W(1500)}
   return res});
 log.push(...out);log.push('--- peticiones lentas (>2 s)');reqs.filter(r=>r.ms>2000).forEach(r=>log.push(`${r.ms} ms ${r.st} ${r.u}`));
 log.push('--- total peticiones '+reqs.length);
 fs.writeFileSync('pages/app.txt',log.join('\n'));fs.writeFileSync('pages/reqs.json',JSON.stringify(reqs));console.log(log.join('\n'));await b.close();process.exit(0)})();
