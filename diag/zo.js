const {chromium}=require('playwright');const fs=require('fs');const http=require('http');
let list;try{list=JSON.parse(fs.readFileSync('diag/servers.json','utf8'))}catch(e){list=[{server:'ZOPlayer',url:'https://gupload.site/data/e/3f3ae028d951'},{server:'ZOPlayer',url:'https://gupload.site/data/e/5dcd02b720f2'}]}
const zo=list.filter(x=>/gupload|zoplayer/i.test(x.url+x.server));console.log('ZOPlayer:',zo.map(x=>x.url));if(!zo.length)process.exit(0);
fs.mkdirSync('pages',{recursive:true});
const UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36';
/* mismo procedimiento que rGup de la app */
async function rGup(u){const U=new URL(u);const id=(U.pathname.match(/\/e\/([a-z0-9]{8,})/i)||[])[1];
  const h=await (await fetch(u,{headers:{'User-Agent':UA,Referer:'https://ww4.animeonline.ninja/'}})).text();
  const base=U.origin+'/data/e/hls/'+id+'/';const m=h.match(/\/data\/e\/hls\/[a-z0-9]+\/([a-z0-9_-]+\.m3u8)/i);
  const qs=[...new Set([m&&m[1],'720p.m3u8','1080p.m3u8','480p.m3u8','360p.m3u8','master.m3u8','index.m3u8'].filter(Boolean))];
  for(const q of qs){const r=await fetch(base+q,{headers:{'User-Agent':UA,Referer:U.origin+'/'}});const t=await r.text();console.log(' ',q,r.status);if(/#EXTM3U/.test(t)&&/#EXTINF|#EXT-X-STREAM-INF/.test(t))return base+q}
  throw new Error('sin enlace')}
(async()=>{
 const res=[];
 for(const z of zo){try{res.push(await rGup(z.url))}catch(e){console.log('rGup',z.url,e.message)}}
 console.log('m3u8:',res);if(!res.length)process.exit(0);
 const pg=`<!doctype html><body style="margin:0;background:#000"><video id=v muted playsinline style="width:100vw;height:100vh"></video><script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js"></script>
 <script>window.ev=[];const v=document.getElementById('v');const h=new Hls();h.on(Hls.Events.ERROR,(e,d)=>ev.push('ERR '+d.type+' '+d.details+' '+(d.fatal?'fatal':'')));h.on(Hls.Events.FRAG_LOADED,(e,d)=>ev.push('frag '+d.frag.sn));h.loadSource(location.hash.slice(1));h.attachMedia(v);v.play().catch(e=>ev.push('play '+e.message))</script>`;
 http.createServer((q,s)=>{s.setHeader('Content-Type','text/html');s.end(pg)}).listen(8125);
 for(const cors of [false,true]){
  const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({userAgent:UA,viewport:{width:640,height:360}});const p=await c.newPage();
  /* cors=true imita el puente nativo de la APK (pide el archivo y añade el permiso) */
  if(cors)await c.route(/gupload\.site\/data\/e\/hls\//,async r=>{const resp=await r.fetch();await r.fulfill({response:resp,headers:{...resp.headers(),'access-control-allow-origin':'*'}})});
  await p.goto('http://localhost:8125/#'+res[0]);await p.waitForTimeout(15000);
  const st=await p.evaluate(()=>{const v=document.getElementById('v');return {rs:v.readyState,t:v.currentTime.toFixed(1),dur:Math.round(v.duration),paused:v.paused,err:v.error&&v.error.code,ev:ev.slice(0,12)}});
  console.log('CORS-puente='+cors,JSON.stringify(st));
  await p.screenshot({path:'pages/hls-'+cors+'.png',timeout:10000}).catch(()=>{});await b.close()}
 process.exit(0)})();
