const fs=require('fs');const UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36';
const g=async(u,ref)=>{const r=await fetch(u,{headers:{'User-Agent':UA,Referer:ref||'https://latanime.org/'},signal:AbortSignal.timeout(20000)});return [r.status,r.url,await r.text()]};
(async()=>{const eps=['la-serpiente-blanca-2019-latino-episodio-1','mazinger-z-latino-episodio-1','link-click-s2-latino-episodio-1','kami-tachi-ni-hirowareta-otoko-s2-latino-episodio-1','bt-x-latino-episodio-13','kimi-no-suizou-wo-tabetai-latino-episodio-1'];
 let saved=0;
 for(const e of eps){const [,,h]=await g('https://latanime.org/ver/'+e);const pl=[...h.matchAll(/data-player="([^"]+)"[^>]*>\s*([^<]*)</g)].map(m=>[m[2].trim(),Buffer.from(m[1],'base64').toString()]);
  const uq=pl.filter(x=>/uqload/i.test(x[1]));
  for(const [n,u] of uq){try{const [st,fu,t]=await g(u);const kind=/no longer available|deleted/i.test(t)?'BORRADO':/eval\(function\(p,a,c,k/.test(t)?'empaquetado':/ad-block wall|op=my_ads/.test(t)?'VARIANTE':'otro';console.log(e,'|',u,'→',fu,st,t.length,kind);
    if(kind==='VARIANTE'&&!saved){saved=1;fs.writeFileSync('pages/uqv.html',t);for(const s of [...t.matchAll(/<script[^>]*src="(\/[^"]+)"/g)].map(m=>m[1])){try{const [s2,,js]=await g(new URL(s,fu).href,fu);fs.writeFileSync('pages/uqv'+s.replace(/[\/?=.]/g,'_')+'.js',js);console.log('   script',s,s2,js.length,/m3u8|sources|jwplayer\(/.test(js)?'TIENE m3u8/sources/jwplayer':'')}catch(x){console.log('   script',s,'ERR',x.message)}}}}catch(x){console.log(e,u,'ERR',x.message)}}
  if(!uq.length)console.log(e,'| sin uqload')}})();
