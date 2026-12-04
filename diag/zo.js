const {chromium}=require('playwright');const fs=require('fs');const http=require('http');
const list=JSON.parse(fs.readFileSync('diag/servers.json','utf8'));
const zo=list.find(x=>/gupload|zoplayer/i.test(x.url)||/zoplayer/i.test(x.server));
console.log('ZOPlayer:',zo&&zo.url);if(!zo)process.exit(0);
fs.mkdirSync('pages',{recursive:true});
const top=`<!doctype html><html><body style="margin:0;background:#000"><iframe id="F" src="${zo.url}" allow="autoplay; fullscreen" style="width:100vw;height:100vh;border:0"></iframe><script>window.msgs=[];addEventListener('message',e=>msgs.push(e.data))</script></body></html>`;
http.createServer((q,s)=>{s.setHeader('Content-Type','text/html');s.end(top)}).listen(8124);
/* bloqueo nativo aproximado de la app (palabras clave de publicidad) */
const ADK=["doubleclick","googlesyndication","adservice","adsystem","adserver","adnxs","popads","popcash","propeller","onclick","adsterra","exoclick","exosrv","juicyads","trafficjunky","hilltopads","clickadu","adcash","monetag","realsrv","admaven","tsyndicate","taboola","outbrain","mgid","pemsrv","cdn4ads","adsco.re","stuffserve","traffichaus","adextrem","bengaldoppio","excavatenearbywand","dcengg","fozekikikiminu","faphouse","voyeurhouse","usbangclub","gzupload"];
const vstate=async p=>Promise.all(p.frames().map(async f=>{try{return await f.evaluate(()=>{const v=document.querySelector('video');if(!v)return location.host+': -';return location.host+`: rs=${v.readyState} t=${v.currentTime.toFixed(1)} ${v.paused?'pausa':'play'} err=${v.error?v.error.code+' '+v.error.message:'-'} ov=${(document.querySelector('[id^=overlay-]')||{}).className||'?'}`})}catch(e){return '(sin acceso)'}}));
(async()=>{
 for(const mode of ['sin','con','app']){
  const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:900,height:420},userAgent:'Mozilla/5.0 (Linux; Android 13; SM-A536E Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36',isMobile:true,hasTouch:true});
  const p=await c.newPage();const log=[];
  p.on('response',r=>{try{const u=r.url();if(/gupload|m3u8|hls|\.jpg/.test(u)&&!/thumb/.test(u))log.push('resp '+r.status()+' '+r.request().resourceType()+' '+u.slice(0,120))}catch(e){}});
  p.on('requestfailed',r=>{const u=r.url();if(/gupload|m3u8|hls/.test(u))log.push('FALLO '+(r.failure()||{}).errorText+' '+u.slice(0,120))});
  c.on('page',np=>log.push('VENTANA NUEVA '+np.url().slice(0,100)));
  p.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/X-Frame|403/.test(t))log.push('consola: '+t.slice(0,160))});
  if(mode!=='sin')await c.addInitScript({content:fs.readFileSync('antiads.js','utf8')});
  if(mode==='app')await c.route('**/*',r=>{const u=r.request().url();let h='';try{h=new URL(u).hostname}catch(e){}if(ADK.some(k=>h.includes(k)))return r.abort();return r.continue()});
  await p.goto('http://localhost:8124/');await p.waitForTimeout(7000);
  log.push('--- inicio: '+(await vstate(p)).join(' | '));
  for(let k=1;k<=5;k++){await p.touchscreen.tap(450,210);await p.waitForTimeout(5000);await p.screenshot({path:`pages/${mode}-${k}.png`});
    log.push(`--- toque ${k}: `+(await vstate(p)).join(' | '));}
  log.push('mensajes a la app: '+JSON.stringify(await p.evaluate(()=>window.msgs)).slice(0,400));
  fs.writeFileSync(`pages/${mode}.txt`,log.join('\n'));await b.close()}
 process.exit(0)})();
