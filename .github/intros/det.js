/* Detector de intros: la intro es el mismo tramo de video (≥40 s) que se repite en dos episodios del mismo anime.
   ffmpeg saca 2 imágenes por segundo de los primeros minutos en 32×18 grises; se busca el tramo común más largo. */
const {spawn}=require('child_process');
const W=32,H=18,PX=W*H,FPS=2;
function sig(url,headers,secs=330,from=0){return new Promise((res)=>{const hs=Object.entries(headers||{}).map(([k,v])=>`${k}: ${v}\r\n`).join('');
  const args=['-hide_banner','-loglevel','error',...(hs?['-headers',hs]:[]),'-rw_timeout','20000000',...(from?['-ss',String(from)]:[]),'-t',String(secs),'-i',url,'-an','-sn','-vf',`fps=${FPS},scale=${W}:${H}:flags=area,format=gray`,'-f','rawvideo','pipe:1'];
  const p=spawn('ffmpeg',args);const ch=[];let err='';p.stdout.on('data',d=>ch.push(d));p.stderr.on('data',d=>err+=d);
  const to=setTimeout(()=>p.kill('SIGKILL'),180000);
  p.on('close',()=>{clearTimeout(to);const buf=Buffer.concat(ch);const n=Math.floor(buf.length/PX),out=[];
    for(let i=0;i<n;i++){const f=buf.subarray(i*PX,(i+1)*PX);let s=0;for(const v of f)s+=v;const m=s/PX;let vr=0;for(const v of f)vr+=(v-m)*(v-m);const sd=Math.sqrt(vr/PX);
      const bits=new Uint8Array(PX);for(let k=0;k<PX;k++)bits[k]=f[k]>m?1:0;out.push({bits,m,sd})}
    res({frames:out,err:err.slice(0,200)})})})}
const flat=f=>f.sd<4;
function eq(a,b){if(flat(a)||flat(b))return flat(a)&&flat(b)&&Math.abs(a.m-b.m)<10?0:2;let d=0;for(let k=0;k<PX;k++)d+=a.bits[k]^b.bits[k];return d<=PX*0.2?1:2}
/* coincide si la imagen de A se parece a la de B en ese instante o medio segundo antes/después (las dos copias no se muestrean en el mismo instante exacto) */
function same(A,B,i,j){let r=eq(A[i],B[j]);if(r===1)return 1;for(const k of [j-1,j+1])if(k>=0&&k<B.length&&eq(A[i],B[k])===1)return 1;return r}
/* tramo común más largo (en cualquier desfase); tolera hasta 3 s seguidos distintos (letreros de créditos, cortes rápidos) */
function common(A,B,minS=40,maxS=165,dbg){let best=null;const GAP=6;
  for(let off=-(B.length-1);off<A.length;off++){const i0=Math.max(0,off),i1=Math.min(A.length,B.length+off);
    let start=-1,last=-1,good=0,miss=0;
    const close=()=>{if(start>=0){const len=(last-start+1)/FPS;const span=last-start+1;if(dbg&&len>=20)dbg.push({len,good,span,a0:start/FPS,b0:(start-off)/FPS});if(len>=minS&&len<=maxS&&good>=span*0.55&&(!best||good>best.good))best={good,a0:start/FPS,a1:(last+1)/FPS,b0:(start-off)/FPS,b1:(last+1-off)/FPS}}start=-1;good=0;miss=0};
    for(let i=i0;i<i1;i++){const r=same(A,B,i,i-off);
      if(r===1){if(start<0)start=i;last=i;good++;miss=0}
      else if(r===0){if(start>=0){miss=0}}
      else if(start>=0){if(++miss>GAP)close()}}
    close()}
  return best}
module.exports={sig,common,FPS};
