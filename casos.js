module.exports=async({open,log,shot})=>{
 const st=p=>p.evaluate(()=>({filas:[...document.querySelectorAll('#home-rows h2')].map(x=>x.firstChild.textContent),rec:document.querySelectorAll('#r0 .card').length,toast:document.getElementById('toast').classList.contains('on')?document.getElementById('toast').textContent:''}));
 for(const n of ['movil','chico','tv','pc']){const p=await open(n);log(n,JSON.stringify(await st(p)));
  log(n,'botones',JSON.stringify(await p.evaluate(()=>{const r=[...document.querySelectorAll('#v-home .topbar .ibtn,#v-home .topbar .brand')].filter(x=>x.offsetWidth).map(x=>{const b=x.getBoundingClientRect();return[x.id||x.className,b.left|0,b.right|0]});return{ancho:innerWidth,r}})));
  await shot(p,n+'-inicio');
  /* simula que falta el estreno más nuevo y se actualiza */
  const quit=()=>p.evaluate(()=>{const c=store.get('nx_homec');c.r[0]=c.r[0].slice(2);store.set('nx_homec',c);document.getElementById('r0').firstElementChild.remove();document.getElementById('r0').dataset.sg='x'});
  await quit();await p.evaluate(()=>document.getElementById('v-home').scrollTop=120);await p.evaluate(()=>document.getElementById('rfr').click());await p.waitForTimeout(300);log(n,'girando',await p.evaluate(()=>document.getElementById('rfr').className));
  await p.waitForFunction(()=>!refreshNow.b,null,{timeout:30000}).catch(()=>log(n,'NO TERMINA'));await p.waitForTimeout(200);log(n,'boton →',JSON.stringify(await st(p)),'scroll',await p.evaluate(()=>document.getElementById('v-home').scrollTop));
  if(n==='pc'){await p.waitForTimeout(4000);await quit();await p.keyboard.press('F5');await p.waitForTimeout(400);await p.waitForFunction(()=>!refreshNow.b,null,{timeout:30000});log('F5 →',(await st(p)).toast)}
  if(n==='movil'){await p.evaluate(()=>{LATEST.p=null;document.getElementById('r0').firstElementChild.remove();document.getElementById('r0').dataset.sg='x';window.__n=document.querySelectorAll('#r0 .card').length;(window.__L.appStateChange||[]).forEach(f=>f({isActive:true}))});await p.waitForTimeout(7000);log('al volver a la app',await p.evaluate(()=>[__n,document.querySelectorAll('#r0 .card').length]));
   await p.evaluate(()=>{const v=document.getElementById('v-home');v.scrollTop=0;const T=(t,y)=>{const o=new Touch({identifier:1,target:v,clientX:200,clientY:y});v.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[o],changedTouches:[o],bubbles:true}))};T('touchstart',200);for(let y=210;y<380;y+=10)T('touchmove',y);window.__T=T});await shot(p,'movil-deslizar');await p.evaluate(()=>__T('touchend',380));await p.waitForTimeout(150);log('deslizar',await p.evaluate(()=>[refreshNow.b,document.getElementById('ptr').className]));await p.waitForFunction(()=>!refreshNow.b,null,{timeout:30000})}
  /* géneros */
  await p.evaluate(()=>go('explore'));await p.waitForTimeout(5000);const g=await p.evaluate(async()=>{const o=[];for(const k of['isekai','shoujo']){document.querySelector(`#genres [data-g="${k}"]`).click();await new Promise(r=>setTimeout(r,4000));o.push(k+': '+[...document.querySelectorAll('#e-grid .card')].slice(0,3).map(x=>x.dataset.url.split('/').pop()).join(', '))}return o});log(n,'generos',g.join(' | '));await shot(p,n+'-explorar');
  log(n,'errores',JSON.stringify(p.errs.slice(0,4)));
  if(n==='movil'){/* Latino automático y calidad */
   for(const u of ['one-piece','death-note','sousou-no-frieren']){await p.evaluate(u=>openDetail('https://animeav1.com/media/'+u),u);await p.waitForTimeout(6000);await p.evaluate(()=>askLang(D.eps[0]));await p.waitForTimeout(1500);const a=await p.evaluate(()=>[...document.querySelectorAll('#l-opts .lx-opt')].map(x=>x.textContent));await p.waitForTimeout(14000);log(u,'idiomas',JSON.stringify(a),'→',JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('#l-opts .lx-opt')].map(x=>x.textContent))));
    if(u==='sousou-no-frieren'){await shot(p,'idiomas');log('calidades',JSON.stringify(await p.evaluate(async()=>{const s=await epFull(D.eps[0].url,false),o={};for(const l of['sub','dub']){const r=await bestOf((s[l]||[]).filter(x=>SRC.canResolve(x)),45000);o[l]=r.map(x=>x.it.server+':'+x.h);o[l+'n']=(s[l]||[]).map(x=>x.server+(SRC.canResolve(x)?'':'*'))}return o})))}
    await p.evaluate(()=>{closeLang();while(stack.length)closeTop()})}
   log('errores',JSON.stringify(p.errs.slice(0,4)))}
  await p.context().close()}
}
