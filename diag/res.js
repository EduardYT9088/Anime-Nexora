// Prueba los extractores de la app contra servidores reales (Latino de animeonline.ninja)
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';
async function nreq(o){const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),25000);
  try{const init={method:o.method||'GET',headers:o.headers||{},redirect:'follow',signal:ctl.signal};if(o.data!=null&&init.method!=='GET')init.body=typeof o.data==='string'?o.data:JSON.stringify(o.data);
    const r=await fetch(o.url,init);const tx=await r.text();const h={};r.headers.forEach((v,k)=>h[k]=v);return{status:r.status,data:tx,headers:h,url:r.url}}finally{clearTimeout(t)}}
async function eps(list){const out=[];for(const u of list){try{const p=await nreq({url:u,headers:{'User-Agent':UA}});
  console.log('pagina',p.status,p.data.length,(p.data.match(/<title>([^<]*)/)||[])[1]);const o=[...p.data.matchAll(/data-type=['"]([^'"]+)['"] data-post=['"](\d+)['"] data-nume=['"]([^'"]+)['"]/g)][0];
  const base=new URL(p.url).origin;const j=await nreq({url:base+'/wp-admin/admin-ajax.php',method:'POST',headers:{'User-Agent':UA,'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest',Referer:u},data:`action=doo_player_ajax&post=${o[2]}&nume=${o[3]}&type=${o[1]}`});
  const emb=JSON.parse(j.data).embed_url;const ms=await nreq({url:emb,headers:{'User-Agent':UA,Referer:base+'/'}});
  for(const lang of ['LAT','SUB']){const blk=(ms.data.split('OD_'+lang+' ')[1]||'').split('</div>')[0];for(const m of blk.matchAll(/go_to_player\('([^']+)'\)[\s\S]*?<span>([^<]*)<\/span>/g))out.push({ep:u,lang,server:m[2],url:m[1]})}}catch(e){console.log('ep error',u,e.message)}}return out}
(async()=>{
  const srv=http.createServer((q,s)=>{const f=path.join(process.cwd(),q.url==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('Content-Type','text/html');s.end(d)})}).listen(8123);
  const list=await eps(['https://ww4.animeonline.ninja/episodio/black-clover-cap-100/','https://ww4.animeonline.ninja/episodio/one-piece-cap-801/','https://ww4.animeonline.ninja/episodio/jujutsu-kaisen-cap-5/']);
  console.log('servidores encontrados',list.length);
  const b=await chromium.launch();const p=await b.newPage();await p.exposeFunction('nreq',nreq);
  await p.addInitScript(()=>{window.Capacitor={isNativePlatform:()=>true,registerPlugin:()=>null,Plugins:{CapacitorHttp:{request:o=>window.nreq(o)}}}});
  await p.goto('http://localhost:8123/index.html');await p.waitForTimeout(6000);
  const rep=[];fs.mkdirSync('pages',{recursive:true});
  for(const it of list){
    const r=await p.evaluate(async u=>{const fn=resolverFor(u);if(!fn)return{res:'SIN EXTRACTOR'};try{const v=await Promise.race([fn(u),new Promise((_,j)=>setTimeout(()=>j(new Error('tiempo')),25000))]);return{res:'OK',v:Array.isArray(v)?v:[v]}}catch(e){return{res:'FALLA',err:String(e&&e.message||e)}}},it.url);
    let play='';if(r.v&&r.v[0]){for(const ref of ['',new URL(it.url).origin+'/']){try{const h={'User-Agent':UA,Range:'bytes=0-2000'};if(ref)h.Referer=ref;const x=await fetch(r.v[0],{headers:h,redirect:'follow'});const ct=x.headers.get('content-type')||'';const body=(await x.text()).slice(0,60).replace(/\s+/g,' ');play+=`[${ref?'con Referer':'sin Referer'}: ${x.status} ${ct} ${body.startsWith('#EXTM3U')?'m3u8':''}] `}catch(e){play+=`[${ref?'con':'sin'} Referer: error ${e.message}] `}}}
    if(r.res!=='OK'){try{const pg=await nreq({url:it.url,headers:{'User-Agent':UA,Referer:'https://ww4.animeonline.ninja/'}});fs.writeFileSync('pages/'+new URL(it.url).hostname+'_'+it.lang+'.html',`<!-- ${it.url} status ${pg.status} final ${pg.url} -->\n`+pg.data)}catch(e){}}
    const line=`${it.lang} ${it.server.padEnd(12)} ${new URL(it.url).hostname.padEnd(22)} ${r.res} ${r.err||''} ${r.v?r.v[0].slice(0,90):''} ${play}`;console.log(line);rep.push(line)}
  fs.writeFileSync('pages/reporte.txt',rep.join('\n'));await b.close();srv.close();process.exit(0)})();
