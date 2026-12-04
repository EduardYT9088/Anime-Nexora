/* Prueba masiva del Latino de Latanime con la app real: ¿se ve en el reproductor de la app? ¿dura el episodio completo (no 30 s)? */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});const log=[];
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{
 const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:900,height:420}});const p=await c.newPage();p.on('pageerror',e=>log.push('ERROR '+e.message));
 /* igual que la APK: YourUpload (vidcache) recibe su Referer */
 await c.route(/mp4upload\.com/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.mp4upload.com/'}}));
 await c.route(/vidcache\.net/,r=>r.continue({headers:{...r.request().headers(),referer:'https://www.yourupload.com/'}}));
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(6000);
 const out=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const res=[];while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   if(!window.Hls)await loadHls().catch(()=>{});
   const idx=await ltLoad();const all=idx.map(e=>e.sl);
   const top=[...new Set(['naruto-shippuden-latino','hunter-x-hunter-2011-latino','mob-psycho-100-latino','link-click-s2-latino','kami-tachi-ni-hirowareta-otoko-s2-latino','mazinger-z-latino','bt-x-latino','kimi-no-suizou-wo-tabetai-latino','seikon-no-qwaser-latino','one-piece-film-strong-world-latino','100-kanojo-latino','one-piece-latino','naruto-shippuden-latino','black-clover-latino','jujutsu-kaisen-latino','kimetsu-no-yaiba-latino','shingeki-no-kyojin-latino','boku-no-hero-academia-latino','death-note-latino','solo-leveling-latino','chainsaw-man-latino','spy-x-family-latino','dandadan-latino','dragon-ball-super-latino','dragon-ball-z-latino','naruto-latino','bleach-latino','tokyo-revengers-latino','oshi-no-ko-latino','shuumatsu-no-valkyrie-s1-latino','haikyuu-latino','one-punch-man-latino','hunter-x-hunter-2011-latino','sword-art-online-latino','re-zero-kara-hajimeru-isekai-seikatsu-latino','tensei-shitara-slime-datta-ken-latino','mob-psycho-100-latino','fullmetal-alchemist-brotherhood-latino','dr-stone-latino','vinland-saga-latino','blue-lock-latino'])].filter(x=>all.includes(x));
   let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;const pool=all.filter(x=>!top.includes(x));const pick=[];while(pick.length<20&&pool.length){pick.push(pool.splice(Math.floor(rnd()*pool.length),1)[0])}
   const list=[...top,...pick];res.push(`catálogo ${all.length} animes en Latino · se prueban ${list.length} (${top.length} populares + ${pick.length} al azar), 1-2 episodios cada uno`);
   const tryPlay=async(url,type)=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;document.body.appendChild(v);let h=null;
     try{if(type==='hls'){h=new Hls({...(NXL.test(url)&&nxLoader()?{loader:nxLoader()}:{})});h.loadSource(url);h.attachMedia(v)}else v.src=url;
       let d=0;for(let i=0;i<40&&!(v.duration>0&&isFinite(v.duration)&&v.readyState>=1);i++)await W(500);d=v.duration;if(!(d>0))return{ok:false,why:'no cargó'};
       v.play().catch(()=>{});for(let i=0;i<24&&!(v.currentTime>1.5);i++)await W(500);return{ok:v.currentTime>1.5,dur:Math.round(d),why:v.currentTime>1.5?'':'no avanzó'}}
     finally{try{h&&h.destroy()}catch(e){}v.remove()}};
   for(const sl of list){let eps=[];try{const{data}=await get(LTB+'/anime/'+sl,{Referer:LTB+'/'});eps=ltEps(data).filter(Boolean)}catch(e){res.push(`${sl} | sin página (${e.message})`);continue}
     if(!eps.length){res.push(`${sl} | sin episodios`);continue}
     const pickEps=[...new Set([eps[0],eps[Math.floor(eps.length/2)]])];
     for(const eu of pickEps){const en=(eu.match(/episodio-(\d+)/)||[])[1];let sv=[];try{sv=await ltServers(eu)}catch(e){res.push(`${sl} ep${en} | ERROR servidores`);continue}
       const rs=sv.filter(x=>SRC.canResolve(x));const web=sv.filter(x=>!SRC.canResolve(x)).map(x=>x.server);
       if(!rs.length){res.push(`${sl} ep${en} | SOLO WEB | ${web.join(',')}`);continue}
       let okR=null;const tried=[];
       for(const x of rs){let r;try{r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('20 s')})])}catch(e){tried.push(x.server+':'+String(e.message||e).slice(0,30));continue}
         const t=await tryPlay(r.streamUrl,r.mediaType);if(t.ok&&t.dur>=75){okR={s:x.server,dur:t.dur,type:r.mediaType};break}tried.push(x.server+':'+(t.ok?`dura ${t.dur}s`:t.why))}
       res.push(okR?`${sl} ep${en} | APP | ${okR.s} | ${Math.floor(okR.dur/60)}:${String(okR.dur%60).padStart(2,'0')} | fallaron: ${tried.join(', ')||'-'}`:`${sl} ep${en} | SIN APP | fallaron: ${tried.join(', ')} | web: ${web.join(',')}`)}}
   return res});
 log.push(...out);fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
