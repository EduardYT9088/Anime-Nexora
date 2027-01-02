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
await ev(`(()=>{const i=P.servers.sub.findIndex(x=>/mp4upload/i.test(x.server));pickServer('sub',i)})()`);
const t0=Date.now();for(let i=0;i<40;i++){if(await ev('P.mode==="video"&&/127.0.0.1/.test(V.currentSrc)&&V.currentTime>.3'))break;await sl(.5)}
o('arranco en',(Date.now()-t0)/1000,'s',await ev(`JSON.stringify({src:V.currentSrc.slice(0,40),h:V.videoHeight,err:V.error&&V.error.message,srv:(P.servers.sub[P.idx]||{}).server})`));
await ev(`(()=>{window.__w=0;window.__k=0;V.addEventListener('waiting',()=>__k++);setInterval(()=>{if(!V.paused&&V.readyState<3)__w+=.25},250);V.muted=true})()`);
const q=()=>ev(`JSON.stringify({t:+V.currentTime.toFixed(1),adelantado:V.buffered.length?+(V.buffered.end(V.buffered.length-1)-V.currentTime).toFixed(0):0,esperas:__k,seg:__w,perdidos:V.getVideoPlaybackQuality().droppedVideoFrames+'/'+V.getVideoPlaybackQuality().totalVideoFrames,srv:(P.servers.sub[P.idx]||{}).server})`);
await ev('SW.ep=P.ep.url;SW.n=2');
for(let i=0;i<14;i++){await sl(3);o(await ev(`JSON.stringify({t:+V.currentTime.toFixed(1),ade:V.buffered.length?+(V.buffered.end(V.buffered.length-1)-V.currentTime).toFixed(0):0,rs:V.readyState,k:__k,s:__w,d:V.getVideoPlaybackQuality().droppedVideoFrames+'/'+V.getVideoPlaybackQuality().totalVideoFrames})`))}
o('puente Mbps',await ev(`(async()=>{V.pause();const t=performance.now();const r=await fetch(V.currentSrc,{headers:{Range:'bytes=60000000-76777215'}});const b=await r.arrayBuffer();return r.status+' '+(b.byteLength*8/(performance.now()-t)/1000).toFixed(1)})()`));
o('chip',await ev(`(async()=>{const q=async(c,w,h)=>{const r=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="'+c+'"',width:w,height:h,bitrate:1e6,framerate:24}});return [r.supported,r.smooth,r.powerEfficient].join()};return 'av1 '+await q('av01.0.08M.08',1920,1080)+' h264 '+await q('avc1.640028',1280,720)+' cpus '+navigator.hardwareConcurrency})()`));
process.exit(0);
