/* Latanime: servidores de varios episodios, qué extrae la app y cómo son las páginas de los que no */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages/emb',{recursive:true});const log=[];
http.createServer((q,s)=>{const p0=decodeURIComponent(q.url.split('?')[0]);const f=path.join('diag',p0==='/'?'index.html':p0);if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
const UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36';
(async()=>{
 const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:900,height:420},userAgent:UA});const p=await c.newPage();p.on('pageerror',e=>log.push('ERROR '+e.message));
 await p.exposeFunction('nxNative',async o=>{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET',body:o.method==='POST'?(typeof o.data==='string'?o.data:JSON.stringify(o.data)):undefined,signal:AbortSignal.timeout(o.readTimeout||25000)});const buf=Buffer.from(await r.arrayBuffer());
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(5000);
 const eps=['https://latanime.org/ver/one-piece-latino-episodio-802','https://latanime.org/ver/one-piece-latino-episodio-850','https://latanime.org/ver/shuumatsu-no-valkyrie-s2-latino-episodio-1','https://latanime.org/ver/kimetsu-no-yaiba-latino-episodio-1','https://latanime.org/ver/black-clover-latino-episodio-100','https://latanime.org/ver/jujutsu-kaisen-s2-latino-episodio-1'];
 const embeds={};
 for(const u of eps){const r=await p.evaluate(async u=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const out=[];let sv=[];try{sv=await ltServers(u)}catch(e){return ['ERR '+e.message]}
   for(const x of sv){if(!SRC.canResolve(x)){out.push(['web',x.server,x.url]);continue}const t0=performance.now();try{const r=await Promise.race([SRC.resolve([x.url]),W(20000).then(()=>{throw new Error('20 s')})]);out.push(['OK',x.server,x.url,r.mediaType,Math.round(performance.now()-t0)])}catch(e){out.push(['FALLA',x.server,x.url,e.message,Math.round(performance.now()-t0)])}}
   return out},u);
  log.push('== '+u.split('/').pop());for(const x of r){log.push('   '+(Array.isArray(x)?x.join(' | '):x));if(Array.isArray(x)&&x[0]!=='OK'){const h=new URL(x[2]).hostname.replace(/^www\./,'');if(!embeds[h])embeds[h]=x[2]}}}
 log.push('--- páginas guardadas');
 for(const [h,u] of Object.entries(embeds)){try{const r=await fetch(u,{headers:{'User-Agent':UA,Referer:'https://latanime.org/'},redirect:'follow',signal:AbortSignal.timeout(20000)});const t=await r.text();fs.writeFileSync('pages/emb/'+h+'.html',t);log.push(`${h} ${r.status} ${r.url} ${t.length}`)}catch(e){log.push(h+' ERR '+e.message)}}
 fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.join('\n'));await b.close();process.exit(0)})();
