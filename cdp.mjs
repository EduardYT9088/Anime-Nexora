const [,,mode,U,S]=process.argv;const l=await (await fetch('http://127.0.0.1:9333/json')).json();const t=l.find(x=>/localhost/.test(x.url))||l[0];
const w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);
const ev=e=>new Promise(r=>{w.onmessage=m=>{const d=JSON.parse(m.data);if(d.id===1)r(d.result&&d.result.result&&d.result.result.value)};w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true}}))});
const P='Capacitor.Plugins.NexoraScreen.';
if(mode==='start')console.log('== start',await ev(`${P}updStart(${JSON.stringify({url:U,sha:S,ver:'9.9.9',wait:20})}).then(()=>'ok',e=>'no: '+e.message)`));
console.log('== info',await ev(`(async()=>JSON.stringify([APP_VER,await ${P}updInfo()]))()`));process.exit(0)
