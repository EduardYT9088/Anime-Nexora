const N=process.argv[2],PT=process.argv[3]||9222;let t;for(let i=0;i<30&&!t;i++){try{const l=await (await fetch(`http://127.0.0.1:${PT}/json`)).json();t=l.find(x=>/^app:|localhost/.test(x.url)&&x.type==='page')}catch(e){}if(!t)await new Promise(r=>setTimeout(r,2000))}
if(!t){console.log('==',N,'NO ABRIO');process.exit(0)}
const w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);let id=0;const pend={};w.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id])pend[d.id](d.result)};
const ev=async e=>{const r=await new Promise(r=>{const i=++id;pend[i]=r;w.send(JSON.stringify({id:i,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true,userGesture:true}}))});return r&&r.result&&(r.result.value??r.exceptionDetails?.exception?.description)};
const sl=s=>new Promise(r=>setTimeout(r,s*1000));const o=(...a)=>console.log('==',N,...a);
o(await ev(`(async()=>APP_VER+' puente '+JSON.stringify(!!(await Capacitor.Plugins.NexoraScreen.proxyPort()).port))()`));
await ev(`(async()=>{const g=document.getElementById('xg-ok');g&&g.click();document.getElementById('sheet').classList.remove('on');cfg.askLang=false;openDetail('https://animeav1.com/media/one-piece')})()`);
for(let i=0;i<25;i++){if(await ev('D.eps.length'))break;await sl(1)}
await ev(`startPlay(D.eps[0],'sub')`);await sl(12);
o('servidores',await ev(`P.servers.sub.map(x=>x.server).join()`));
o('chip AV1',await ev(`(async()=>{const n=Capacitor.Plugins.NexoraScreen;return n.hwAv1?JSON.stringify(await n.hwAv1()):'no aplica'})()`),'NOAV1',await ev('NOAV1'));
const q=()=>ev(`JSON.stringify({t:+V.currentTime.toFixed(1),h:V.videoHeight,ade:V.buffered.length?+(V.buffered.end(V.buffered.length-1)-V.currentTime).toFixed(0):0,esperas:window.__k,seg:window.__w,d:V.getVideoPlaybackQuality().droppedVideoFrames+'/'+V.getVideoPlaybackQuality().totalVideoFrames,srv:(P.servers.sub[P.idx]||{}).server})`);
await ev(`(()=>{window.__w=0;window.__k=0;V.addEventListener('waiting',()=>__k++);setInterval(()=>{if(!V.paused&&V.readyState<3)__w+=.25},250);V.muted=true})()`);
await sl(20);o('elegido solo',await q());
await ev(`(()=>{document.getElementById('toast').textContent='';const i=P.servers.sub.findIndex(x=>/mp4upload/i.test(x.server));pickServer('sub',i)})()`);
for(let i=0;i<12;i++){await sl(4);const a=await q();o('mp4upload a mano',a,await ev(`document.getElementById('toast').textContent`));if(!/MP4Upload/.test(a)&&i>2)break}
await sl(15);o('despues',await q(),'recordado',await ev(`store.get('nx_noav1',0)`));
process.exit(0);
