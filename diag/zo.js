const {chromium}=require('playwright');const fs=require('fs');const http=require('http');
const list=JSON.parse(fs.readFileSync('diag/servers.json','utf8'));
const zo=list.find(x=>/gupload|zoplayer/i.test(x.url)||/zoplayer/i.test(x.server));
console.log('ZOPlayer:',zo&&zo.url);if(!zo)process.exit(0);
fs.mkdirSync('pages',{recursive:true});
const top=`<!doctype html><html><body style="margin:0;background:#000"><iframe id="F" src="${zo.url}" allow="autoplay; fullscreen" style="width:100vw;height:100vh;border:0"></iframe><script>window.msgs=[];addEventListener('message',e=>msgs.push(e.data))</script></body></html>`;
http.createServer((q,s)=>{s.setHeader('Content-Type','text/html');s.end(top)}).listen(8124);
(async()=>{
 for(const mode of ['sin','con']){
  const b=await chromium.launch();const c=await b.newContext({viewport:{width:900,height:420},userAgent:'Mozilla/5.0 (Linux; Android 13; SM-A536E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',isMobile:true,hasTouch:true});
  const p=await c.newPage();const log=[];const hosts={};
  p.on('request',r=>{try{const h=new URL(r.url()).hostname;hosts[h]=(hosts[h]||0)+1;if(['document','media','xhr','fetch'].includes(r.resourceType()))log.push(r.resourceType()+' '+r.frame().url().slice(0,40)+' -> '+r.url().slice(0,140))}catch(e){}});
  c.on('page',np=>log.push('VENTANA NUEVA '+np.url()));
  p.on('console',m=>{if(m.type()==='error')log.push('consola: '+m.text().slice(0,140))});
  if(mode==='con')await c.addInitScript({content:fs.readFileSync('antiads.js','utf8')});
  await p.goto('http://localhost:8124/');await p.waitForTimeout(6000);
  await p.screenshot({path:`pages/${mode}-0.png`});
  const fr=p.frames().find(f=>f.url().includes(new URL(zo.url).hostname))||p.frames()[1];
  if(fr&&mode==='sin'){try{fs.writeFileSync('pages/zo.html',await fr.content())}catch(e){}}
  for(let k=1;k<=4;k++){await p.mouse.click(450,210);await p.waitForTimeout(4000);await p.screenshot({path:`pages/${mode}-${k}.png`});
    const st=await Promise.all(p.frames().map(async f=>{try{return await f.evaluate(()=>{const v=document.querySelector('video');return location.host+': video='+(v?`${v.readyState}/${Math.round(v.currentTime)}s/${v.paused?'pausa':'play'} src=${(v.currentSrc||'').slice(0,60)}`:'no')})}catch(e){return f.url().slice(0,50)+' (sin acceso)'}}));
    log.push(`--- clic ${k}: `+st.join(' | '));}
  log.push('mensajes a la app: '+JSON.stringify(await p.evaluate(()=>window.msgs)));
  log.push('hosts: '+JSON.stringify(Object.entries(hosts).sort((a,b)=>b[1]-a[1]).slice(0,40)));
  fs.writeFileSync(`pages/${mode}.txt`,log.join('\n'));await b.close()}
 process.exit(0)})();
