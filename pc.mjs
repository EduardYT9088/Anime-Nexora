import fs from 'fs';const N=process.argv[2];
let t;for(let i=0;i<30&&!t;i++){try{const l=await (await fetch('http://127.0.0.1:9222/json')).json();t=l.find(x=>x.type==='page'&&x.url.startsWith('app://'))}catch(e){}if(!t)await new Promise(r=>setTimeout(r,2000))}
if(!t){console.log('==',N,'NO ABRIO');process.exit(0)}
const w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);let id=0;const errs=[];const pend={};
w.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)pend[d.id]&&pend[d.id](d.result);else if(d.method==='Runtime.exceptionThrown')errs.push((d.params.exceptionDetails.exception||{}).description||d.params.exceptionDetails.text)};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;w.send(JSON.stringify({id:i,method,params}))});
const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});return r&&r.result&&r.result.value};
await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Page.reload');await new Promise(r=>setTimeout(r,9000));
console.log('==',N,'tarjeta',await ev(`(document.querySelector('#xgreet.go')||{textContent:'no'}).textContent.replace(/\\s+/g,' ').trim()`));
const s=await cmd('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync('shot-'+N+'.jpg',Buffer.from(s.data,'base64'));
await ev(`document.getElementById('xg-ok')&&document.getElementById('xg-ok').click()`);await new Promise(r=>setTimeout(r,12000));
console.log('==',N,await ev(`(async()=>JSON.stringify({ver:APP_VER,arq:NX_ARCH,portadas:document.querySelectorAll('#v-home img').length,cargadas:[...document.querySelectorAll('#v-home img')].filter(i=>i.naturalWidth>0).length,upd107:document.getElementById('upd').classList.contains('on'),cerro:!document.getElementById('xgreet'),h264:document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'),mse:!!(window.MediaSource&&MediaSource.isTypeSupported('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')),upd:await Capacitor.Plugins.NexoraScreen.updInfo(),desc:!!(await Capacitor.Plugins.NexoraScreen.dlList()).items}))()`),'errores',JSON.stringify(errs.slice(0,4)));
process.exit(0)
