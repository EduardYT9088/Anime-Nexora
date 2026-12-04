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
const flat=f=>f.sd<10;
function same(a,b){if(flat(a)||flat(b))return flat(a)&&flat(b)&&Math.abs(a.m-b.m)<12?0:2;let d=0;for(let k=0;k<PX;k++)d+=a.bits[k]^b.bits[k];return d<=PX*0.16?1:2}
/* tramo común más largo (en cualquier desfase): devuelve inicio/fin en A y en B, en segundos */
function common(A,B,minS=40,maxS=160){let best=null;
  for(let off=-(B.length-1);off<A.length;off++){/* i en A, j=i-off en B */
    let run=0,good=0,start=-1,gap=0;
    const i0=Math.max(0,off),i1=Math.min(A.length,B.length+off);
    for(let i=i0;i<=i1;i++){const r=i<i1?same(A[i],B[i-off]):2;
      if(r<2){if(run===0)start=i;run++;if(r===1)good++;gap=0}
      else{if(run&&gap<1&&i<i1){gap++;run++;continue}
        if(run){const len=(run-gap)/FPS;if(good>=minS*FPS*0.6&&len>=minS&&len<=maxS&&(!best||good>best.good))best={good,a0:start/FPS,a1:(start+run-gap)/FPS,b0:(start-off)/FPS,b1:(start-off+run-gap)/FPS}}
        run=0;good=0;gap=0}}}
  return best}
module.exports={sig,common,FPS};
