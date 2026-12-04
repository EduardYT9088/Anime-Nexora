const fs=require('fs');const UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36';
const unpack=src=>{const m=src.match(/eval\((function\(p,a,c,k,e,d\)[\s\S]*?\.split\('\|'\)[^)]*\))\)/);if(!m)return'';try{return eval('('+m[1]+')')}catch(e){return''}};
(async()=>{for(const u of ['https://uqload.cx/embed-se3c7fae0ars.html','https://uqload.cx/embed-ufkom3kp9e6k.html']){const r=await fetch(u,{headers:{'User-Agent':UA,Referer:'https://latanime.org/'}});const t=await r.text();const id=u.match(/embed-(\w+)/)[1];
  fs.writeFileSync('pages/uq-'+id+'.html',t);fs.writeFileSync('pages/uq-'+id+'.js',unpack(t));console.log(id,t.length,unpack(t).length,r.headers.get('set-cookie'))}})();
