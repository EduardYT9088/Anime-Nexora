/* la app real (index.html) en Chrome, con un CapacitorHttp de prueba (como el nativo del teléfono) y SIN permiso CORS extra */
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
fs.mkdirSync('pages',{recursive:true});
http.createServer((q,s)=>{const f=path.join('diag',decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');s.end(fs.readFileSync(f))}).listen(8126);
(async()=>{
 const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:900,height:420}});const p=await c.newPage();const log=[];
 p.on('pageerror',e=>log.push('ERROR '+e.message));p.on('console',m=>{if(/nxt|ERROR|HLS/i.test(m.text()))log.push('consola '+m.text().slice(0,200))});
 const nreq={n:0,bytes:0};
 await p.exposeFunction('nxNative',async o=>{nreq.n++;try{const r=await fetch(o.url,{headers:o.headers||{},method:o.method||'GET'});const buf=Buffer.from(await r.arrayBuffer());nreq.bytes+=buf.length;
   const bin=o.responseType==='arraybuffer'||o.responseType==='blob';log.push('nativo '+r.status+' '+(bin?'bin ':'txt ')+buf.length+' '+o.url.slice(0,90));
   return {status:r.status,url:r.url,headers:{},data:bin?buf.toString('base64'):buf.toString('utf8')}}catch(e){log.push('nativo FALLO '+e.message+' '+o.url);throw e}});
 await p.addInitScript(()=>{const NHm={request:o=>window.nxNative(o)};window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:n=>n==='CapacitorHttp'?NHm:null,isPluginAvailable:n=>n==='CapacitorHttp',Plugins:{CapacitorHttp:NHm}}});
 await p.goto('http://localhost:8126/');await p.waitForTimeout(5000);
 const r=await p.evaluate(async()=>{while(stack.length){try{UPD.must=false}catch(e){}closeTop()}
   D.data={title:'One Piece'};P.list=[{number:801,url:'https://x/op-801'},{number:802,url:'https://x/op-802'}];P.ep=P.list[0];
   P.servers={dub:[{server:'ZOPlayer',url:'https://gupload.site/data/e/3f3ae028d951'}],sub:[]};
   document.getElementById('player').classList.add('on');stack.push('player');
   pickServer('dub',0);await new Promise(r=>setTimeout(r,25000));
   return {mode:P.mode,rs:V.readyState,t:V.currentTime.toFixed(1),dur:Math.round(V.duration),paused:V.paused,err:V.error&&V.error.code,src:(V.currentSrc||'').slice(0,40),diag:P.diag,loader:document.getElementById('ploader').className+' '+document.getElementById('ptxt').textContent}});
 log.push('RESULTADO '+JSON.stringify(r));log.push('peticiones nativas '+nreq.n+' bytes '+nreq.bytes);
 await p.screenshot({path:'pages/app.png',timeout:10000}).catch(()=>{});
 fs.writeFileSync('pages/app.txt',log.join('\n'));console.log(log.slice(-40).join('\n'));await b.close();process.exit(0)})();
