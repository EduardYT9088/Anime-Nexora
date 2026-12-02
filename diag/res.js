// Prueba los extractores de la app contra servidores reales (Latino de animeonline.ninja)
const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';
const {execFile}=require('child_process');
function nreq(o){return new Promise(res=>{const args=['-s','-L','--compressed','-m','25','-o','/tmp/nb','-D','/tmp/nh','-w','%{http_code} %{url_effective}','-X',o.method||'GET'];
  for(const [k,v] of Object.entries(o.headers||{}))args.push('-H',k+': '+v);if(!Object.keys(o.headers||{}).some(k=>/user-agent/i.test(k)))args.push('-A',UA);
  if(o.data!=null&&(o.method||'GET')!=='GET')args.push('--data-raw',typeof o.data==='string'?o.data:JSON.stringify(o.data));args.push(o.url);
  execFile('curl',args,{maxBuffer:1e8},(e,out)=>{let data='';try{data=fs.readFileSync('/tmp/nb','utf8')}catch(x){}const [st,...u]=String(out||'').split(' ');
    const h={};try{fs.readFileSync('/tmp/nh','utf8').split(/\r?\n/).forEach(l=>{const i=l.indexOf(':');if(i>0)h[l.slice(0,i).toLowerCase()]=l.slice(i+1).trim()})}catch(x){}
    res({status:+st||0,data,headers:h,url:u.join(' ')||o.url})})})}
let Q=Promise.resolve();const nreqQ=o=>{const p=Q.then(()=>nreq(o));Q=p.catch(()=>{});return p};
async function eps(list){const out=[];for(const u of list){try{const p=await nreq({url:u,headers:{'User-Agent':UA}});
  console.log('pagina',p.status,p.data.length,(p.data.match(/<title>([^<]*)/)||[])[1]);const o=[...p.data.matchAll(/data-type=['"]([^'"]+)['"] data-post=['"](\d+)['"] data-nume=['"]([^'"]+)['"]/g)][0];
  const base=new URL(p.url).origin;const j=await nreq({url:base+'/wp-admin/admin-ajax.php',method:'POST',headers:{'User-Agent':UA,'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest',Referer:u},data:`action=doo_player_ajax&post=${o[2]}&nume=${o[3]}&type=${o[1]}`});
  const emb=JSON.parse(j.data).embed_url;const ms=await nreq({url:emb,headers:{'User-Agent':UA,Referer:base+'/'}});
  for(const lang of ['LAT','SUB']){const blk=(ms.data.split('OD_'+lang+' ')[1]||'').split('</div>')[0];for(const m of blk.matchAll(/go_to_player\('([^']+)'\)[\s\S]*?<span>([^<]*)<\/span>/g))out.push({ep:u,lang,server:m[2],url:m[1]})}}catch(e){console.log('ep error',u,e.message)}}return out}
(async()=>{
  const srv=http.createServer((q,s)=>{const f=path.join(process.cwd(),q.url==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('Content-Type','text/html');s.end(d)})}).listen(8123);
  const list=JSON.parse(fs.readFileSync('diag/list.json','utf8')).filter(x=>x.lang!=='ES');
  console.log('servidores encontrados',list.length);
  const b=await chromium.launch();const p=await b.newPage();await p.exposeFunction('nreq',nreqQ);
  await p.addInitScript(()=>{window.Capacitor={isNativePlatform:()=>true,registerPlugin:()=>null,Plugins:{CapacitorHttp:{request:o=>window.nreq(o)}}}});
  await p.goto('http://localhost:8123/index.html');await p.waitForTimeout(6000);await p.addScriptTag({content:fs.readFileSync('diag/cand.js','utf8')});
  const rep=[];fs.mkdirSync('pages',{recursive:true});
  for(const it of list){
    const CK=null;
    const r=await p.evaluate(async ([u,ck])=>{const fn=ck?CAND[ck]:resolverFor(u);if(!fn)return{res:'SIN EXTRACTOR'};try{const v=await Promise.race([fn(u),new Promise((_,j)=>setTimeout(()=>j(new Error('tiempo')),25000))]);return{res:'OK',v:Array.isArray(v)?v:[v]}}catch(e){return{res:'FALLA',err:String(e&&e.message||e)}}},[it.url,CK]);
    if(CK==='hexget'&&r.res!=='OK'){const r2=await p.evaluate(async u=>{try{const v=await CAND.xfs(u);return{res:'OK(xfs)',v:[].concat(v)}}catch(e){return{res:'FALLA xfs',err:String(e.message)}}},it.url);if(r2.v)Object.assign(r,r2);else r.err+=' | '+r2.err}
    let play='';if(r.v&&r.v[0]){const NAV=await p.evaluate(()=>navigator.userAgent);const RF=/mp4upload|lulu/.test(it.url)?'https://www.mp4upload.com/':'';
      const hd={'User-Agent':NAV};if(RF)hd.Referer=RF;
      try{const v=r.v[0];const x=await nreqQ({url:v,headers:{...hd,Range:'bytes=0-1'}});
        if(/mpegurl/i.test(x.headers['content-type']||'')||/\.m3u8/.test(v)){let m=await nreqQ({url:v,headers:hd});let txt=m.data;
          if(/#EXT-X-STREAM-INF/.test(txt)){const sub=txt.split('\n').find(l=>l.trim()&&!l.startsWith('#'));m=await nreqQ({url:new URL(sub.trim(),m.url||v).href,headers:hd});txt=m.data}
          const d=[...txt.matchAll(/#EXTINF:([\d.]+)/g)].reduce((a,q)=>a+ +q[1],0);play=`HLS duración ${Math.round(d)} s (${(d/60).toFixed(1)} min)`}
        else{const cr=x.headers['content-range']||'';const tot=+(cr.split('/')[1]||0);play=`MP4 ${x.status} tamaño ${(tot/1048576).toFixed(1)} MB`}}catch(e){play='error '+e.message}}
    if(r.res!=='OK'){try{const pg=await nreqQ({url:it.url,headers:{'User-Agent':UA,Referer:'https://ww4.animeonline.ninja/'}});fs.writeFileSync('pages/'+new URL(it.url).hostname+'_'+it.lang+'.html',`<!-- ${it.url} status ${pg.status} final ${pg.url} -->\n`+pg.data)}catch(e){}}
    const line=`${it.lang} ${it.server.padEnd(12)} ${new URL(it.url).hostname.padEnd(22)} ${r.res} ${r.err||''} ${r.v?r.v[0].slice(0,90):''} ${play}`;console.log(line);rep.push(line)}
  fs.writeFileSync('pages/reporte.txt',rep.join('\n'));await b.close();srv.close();process.exit(0)})();
