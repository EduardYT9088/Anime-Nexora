/* extractores candidatos (se prueban en la página de la app, con su get()) */
window.CAND={
 uq:async u=>{const{data:h}=await get(u,{'User-Agent':FF,'Referer':'https://uqload.vc/'});const s=sniff(h);if(!s)throw new Error('sin enlace '+h.length);return s},
 mp4u:async u=>{const{data:h}=await get(u,{'User-Agent':FF,'Referer':'https://www.mp4upload.com/'});const m=h.match(/src:\s*"(https?:[^"]+\.mp4[^"]*)"/)||[];const s=m[1]||sniff(h);if(!s)throw new Error('sin enlace');return s},
 lulu:async u=>{const{data:h}=await get(u,{'User-Agent':FF,'Referer':new URL(u).origin+'/'});const s=sniff(h);if(!s)throw new Error('sin enlace '+h.length+' '+h.slice(0,200));return s},
 xfs:async u=>{const U=new URL(u);const code=(U.pathname.replace('.html','').match(/(?:\/e\/|\/d\/|\/embed-|\/)([a-z0-9]{12})/i)||[])[1];if(!code)throw new Error('sin código');
   const r=await NH.request({url:U.origin+'/dl',method:'POST',headers:{'User-Agent':FF,'Content-Type':'application/x-www-form-urlencoded','Referer':u,'Origin':U.origin},data:`op=embed&file_code=${code}&auto=1&referer=`,responseType:'text'});
   const s=sniff(r.data);if(!s)throw new Error('sin enlace POST '+String(r.data).length+' '+String(r.data).slice(0,300));return s},
 hexget:async u=>{const{data:h}=await get(u,{'User-Agent':FF,'Referer':new URL(u).origin+'/'});const s=sniff(h);if(!s)throw new Error('sin enlace '+h.length+' '+h.slice(0,300).replace(/\s+/g,' '));return s},
 p2p:async u=>{const U=new URL(u);const id=U.hash.slice(1);const r=await get(`${U.origin}/api/public/resolve?file1=${encodeURIComponent(id)}`,{'Accept':'application/json','Referer':u});const j=JSON.parse(r.data||'{}');if(!j.url)throw new Error('sin url '+String(r.data).slice(0,200));
   const fn=resolverFor(j.url);return fn?[j.url,...[].concat(await fn(j.url))]:['REDIRIGE '+j.url]},
};
