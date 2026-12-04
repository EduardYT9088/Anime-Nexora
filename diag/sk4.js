/* Prueba del detector de intros contra los tiempos de AniSkip (donde existen) */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');const det=require('./det.js');
fs.mkdirSync('pages',{recursive:true});const T0=Date.now();const lg=(...a)=>console.log(((Date.now()-T0)/1000|0)+'s',...a);
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
const CASES0=[['one-piece',801,802,'sub'],['one-piece',1000,1001,'sub'],['one-piece',801,802,'dub'],['dandadan',1,2,'sub'],['kikansha-no-mahou-wa-tokubetsu-desu',4,5,'sub'],['kikansha-no-mahou-wa-tokubetsu-desu-2nd-season',4,5,'sub'],['black-clover-2nd-season',1,2,'sub'],['black-clover',170,169,'sub'],['kimetsu-no-yaiba',4,5,'sub'],['jujutsu-kaisen',3,4,'dub'],['one-piece',790,791,'sub']];
const CASES=[['one-piece',801,802,'sub'],['one-piece',1000,1001,'sub'],['black-clover-2nd-season',1,2,'sub'],['black-clover',170,169,'sub']];
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);await p.evaluate(()=>{while(stack.length){try{UPD.must=false}catch(e){}closeTop()}});
 const stream=(slug,n,lang)=>p.evaluate(async([slug,n,lang])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
   if(D.url!==AV+'/media/'+slug){await openDetail(AV+'/media/'+slug);await W(2500)}const ep=D.eps.find(e=>+e.number===n);if(!ep)return null;
   const s=await epFull(ep.url,lang==='dub');if(lang==='dub'&&!(s.dub||[]).length){try{s.dub=await njDub(ep)||[]}catch(e){}}
   const pref=x=>/voe|filemoon|byse|hls|streamwish|uqload|mp4upload/i.test(x.server)?0:1;
   for(const x of (s[lang]||[]).filter(x=>SRC.canResolve(x)).sort((a,b)=>pref(a)-pref(b))){try{const r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('t')})]);
     const ref=nxRef(r.streamUrl)||(()=>{try{const h=new URL(r.streamUrl).hostname;for(const [rx,v] of PXREF)if(rx.test(h))return v}catch(e){}return new URL(r.resolvedFrom||x.url).origin+'/'})();
     return{url:r.streamUrl,ref,srv:x.server,malId:D.data.malId}}catch(e){}}return null},[slug,n,lang]);
 const ask=(id,n)=>p.evaluate(async([id,n])=>{try{const{data}=await get(`https://api.aniskip.com/v2/skip-times/${id}/${n}?types[]=op&episodeLength=0`,{Accept:'application/json'});return (JSON.parse(data).results||[]).map(r=>r.interval.startTime.toFixed(1)+'–'+r.interval.endTime.toFixed(1)+' (len '+Math.round(r.episodeLength)+')').join(' | ')}catch(e){return 'sin datos'}},[id,n]);
 const o=[];
 for(const [slug,x,y,lang] of CASES){const t0=Date.now();const A=await stream(slug,x,lang),B=await stream(slug,y,lang);if(!A||!B){o.push(`${slug} ${x}/${y} ${lang}: sin video`);continue}
   const H=s=>({Referer:s.ref,'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});
   const [sa,sb]=await Promise.all([det.sig(A.url,H(A),480),det.sig(B.url,H(B),480)]);const dbg=[];const c=det.common(sa.frames,sb.frames,40,165,dbg);dbg.sort((x,y)=>y.good-x.good);const fl=a=>a.frames.filter(f=>f.sd<4).length;o.push('   tramos: '+dbg.slice(0,6).map(r=>`A${r.a0}/B${r.b0} ${r.len}s (${r.good}/${r.span})`).join(' · ')+` · planos A${fl(sa)} B${fl(sb)} sd medio A${(sa.frames.reduce((s,f)=>s+f.sd,0)/sa.frames.length).toFixed(1)}`);
   const ka=await ask(A.malId,x),kb=await ask(A.malId,y);
   o.push(`${slug} ${lang} ep${x} vs ep${y} [${A.srv}] (${sa.frames.length/2}s/${sb.frames.length/2}s leídos, ${((Date.now()-t0)/1000)|0}s): detector ep${x} ${c?c.a0+'–'+c.a1:'—'} · ep${y} ${c?c.b0+'–'+c.b1:'—'} || AniSkip ep${x}: ${ka} · ep${y}: ${kb}${sa.err?' ERR '+sa.err:''}`);lg(o.at(-1))}
 fs.writeFileSync('pages/sk4.txt',o.join('\n'));await b.close();process.exit(0)})();
