import subprocess,re,html,time,threading
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0"
def g(u,ref=""):
    return html.unescape(subprocess.run(["curl","-sL","--compressed","-m","25","-A",UA,"-e",ref,u],capture_output=True,text=True,errors="replace").stdout)
def part(u,a,b,out,i):
    r=subprocess.run(["curl","-sk","-m","40","-A",UA,"-e","https://www.mp4upload.com/","-r",f"{a}-{b}","-o","/dev/null","-w","%{http_code} %{size_download} %{time_starttransfer} %{time_total}",u],capture_output=True,text=True).stdout.split();out[i]=r
MB=1<<20
for x in ("one-piece","sousou-no-frieren","demons-crest","spy-x-family","kanata-kara"):
    b=g(f"https://animeav1.com/media/{x}/1");m=re.search(r'server:"MP4Upload",url:"([^"]+)"',b)
    if not m:print("==",x,"sin mp4upload");continue
    p=g(m.group(1),"https://www.mp4upload.com/");f=re.search(r'<video[^>]*\ssrc="(https?:[^"]+\.mp4[^"]*)"',p,re.I) or re.search(r'src:\s*"(https?:[^"]+\.mp4[^"]*)"',p)
    if not f:print("==",x,"sin enlace",len(p),re.findall(r"<title>.*?</title>|<video[^>]{0,300}|https?://[^\'\"\s]+mp4[^\'\"\s]*",p)[:6]);continue
    u=f.group(1);hd=subprocess.run(["curl","-skI","-m","20","-A",UA,"-e","https://www.mp4upload.com/",u],capture_output=True,text=True).stdout
    print("==",x,u.split('/')[2],re.findall(r'(?im)^(HTTP\S* \d+|content-length: \d+|accept-ranges: \S+|server: .*)',hd))
    q=subprocess.run(["ffprobe","-v","error","-user_agent",UA,"-headers","Referer: https://www.mp4upload.com/\r\n","-tls_verify","0","-show_entries","format=duration,bit_rate:stream=codec_name,width,height","-of","csv=p=0",u],capture_output=True,text=True);print("==   info",q.stdout.split(),q.stderr[:100])
    for n,sz in ((1,16),(2,8),(4,4),(6,4)):
        o=[None]*n;t=time.time();th=[threading.Thread(target=part,args=(u,(20+i*sz)*MB,(20+(i+1)*sz)*MB-1,o,i)) for i in range(n)];[z.start() for z in th];[z.join() for z in th];d=time.time()-t
        tot=sum(int(r[1]) for r in o if r and len(r)>1);print(f"==   {n} conexiones: {tot/MB/d*8:.1f} Mbps",[r[0]+" ttfb "+r[2][:4] for r in o if r])
