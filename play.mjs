const N=process.argv[2],PT=process.argv[3]||9222;let t;for(let i=0;i<30&&!t;i++){try{const l=await (await fetch(`http://127.0.0.1:${PT}/json`)).json();t=l.find(x=>/^app:|localhost/.test(x.url)&&x.type==='page')}catch(e){}if(!t)await new Promise(r=>setTimeout(r,2000))}
if(!t){console.log('==',N,'NO ABRIO');process.exit(0)}
const w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);let id=0;const pend={};w.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id])pend[d.id](d.result)};
const ev=async e=>{const r=await new Promise(r=>{const i=++id;pend[i]=r;w.send(JSON.stringify({id:i,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true,userGesture:true}}))});return r&&r.result&&(r.result.value??r.exceptionDetails?.exception?.description)};
const sl=s=>new Promise(r=>setTimeout(r,s*1000));const o=(...a)=>console.log('==',N,...a);
o(await ev(`(async()=>APP_VER+' puente '+JSON.stringify(!!(await Capacitor.Plugins.NexoraScreen.proxyPort()).port))()`));
await ev(`(async()=>{const g=document.getElementById('xg-ok');g&&g.click();document.getElementById('sheet').classList.remove('on');cfg.askLang=false;openDetail('https://animeav1.com/media/one-piece')})()`);
for(let i=0;i<25;i++){if(await ev('D.eps.length'))break;await sl(1)}
await ev(`(()=>{window.__lg=[];const t0=performance.now(),L=(...a)=>__lg.push(((performance.now()-t0)/1000).toFixed(1)+' '+a.join(' '));const A=attach;window.attach=attach=function(u,t,k){L('ATTACH',t,String(u).slice(0,60));return A(u,t,k)};const D0=diag;diag=function(x){L('DIAG',x);return D0(x)};const R=resolveBest;resolveBest=function(l){L('RESOLVE',l.map(x=>x.server).join());return R(l)};const S=toast;toast=function(m,k){L('TOAST',m);return S(m,k)};V.addEventListener('playing',()=>L('PLAYING',(P.servers.sub[P.idx]||{}).server,V.videoHeight))})()`).then(x=>x&&o('inst',x));
await ev(`startPlay(D.eps[0],'sub')`);
for(let i=0;i<5;i++){await sl(15);o(i*15+15+'s',await ev(`JSON.stringify({t:+V.currentTime.toFixed(1),h:V.videoHeight,modo:P.mode,srv:(P.servers.sub[P.idx]||{}).server,skip:[...(P.skip||[])].map(u=>u.split('/')[2])})`))}
for(const x of JSON.parse(await ev('JSON.stringify(__lg)')))o('  ',x);
process.exit(0);
