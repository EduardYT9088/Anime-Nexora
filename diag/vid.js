const fs=require('fs');const UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36';
const g=async(u,ref)=>{const r=await fetch(u,{headers:{'User-Agent':UA,Referer:ref||'https://www.mp4upload.com/'},signal:AbortSignal.timeout(20000)});return [r.status,r.url,await r.text()]};
(async()=>{const [st,,js]=await g('https://www.mp4upload.com/player/vjs10/player.js?4');fs.writeFileSync('pages/mp4u-player.js',js);console.log('player.js',st,js.length);
 for(const m of js.matchAll(/["'`]([^"'`]*(?:\/api\/|\.m3u8|\.mp4|source|\/dl|\/v\/)[^"'`]{0,80})["'`]/g))console.log('  ',m[1].slice(0,120));
 const imps=[...js.matchAll(/from\s*["']([^"']+)["']|import\(["']([^"']+)["']\)/g)].map(m=>m[1]||m[2]);console.log('imports',imps.slice(0,10));
 for(const i of imps.slice(0,6)){try{const [s2,u2,j2]=await g(new URL(i,'https://www.mp4upload.com/player/vjs10/').href);fs.writeFileSync('pages/mp4u-'+i.replace(/[^\w]/g,'_')+'.js',j2);console.log('imp',u2,s2,j2.length);for(const m of j2.matchAll(/["'`]([^"'`]*(?:\/api\/|\.m3u8|data-code|dataset\.code|\/dl\b)[^"'`]{0,80})["'`]/g))console.log('    ',m[1].slice(0,120))}catch(e){console.log('imp',i,e.message)}}
})();
