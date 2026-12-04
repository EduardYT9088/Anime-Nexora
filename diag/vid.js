const UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36';
(async()=>{const g=async u=>{const r=await fetch(u,{headers:{'User-Agent':UA,Referer:'https://latanime.org/'}});return [r.status,await r.text()]};
 for(const s of ['black-clover-latino','black-clover-mahou-tei-no-ken-latino','black-clover-sword-of-the-wizard-king-latino']){const [st,t]=await g('https://latanime.org/anime/'+s);const n=[...new Set(t.match(/-episodio-(\d+)"/g)||[])].map(x=>+x.match(/\d+/)[0]).sort((a,b)=>a-b);console.log(s,st,n.length,n.slice(-3))}
 const [st,t]=await g('https://animeav1.com/media/black-clover');const n=[...new Set(t.match(/\/media\/black-clover\/(\d+)/g)||[])].map(x=>+x.split('/').pop()).sort((a,b)=>a-b);console.log('animeav1',st,n.length,n.slice(-4));
 const [s2,t2]=await g('https://animeav1.com/media/black-clover/171');console.log('av1 171',s2,(t2.match(/<title>[^<]*/)||[''])[0],/Latino|DUB|dub/i.test(t2)?'menciona dub':'', (t2.match(/"(?:DUB|SUB)"/g)||[]).join(','));
})();
