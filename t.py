import subprocess,re,html
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36"
def g(u,ref=""):
    r=subprocess.run(["curl","-sL","--compressed","-m","25","-A",UA,"-e",ref,"-w","\n@@%{http_code}",u],capture_output=True,text=True,errors="replace").stdout
    b,_,c=r.rpartition("\n@@");return c,html.unescape(b)
def L(u):
    c,b=g(u);return tuple(dict.fromkeys(re.findall(r'href="(/media/[^"/]+)"',b))),b
for x in ("neko-to-ryuu-2nd-season","one-piece","naruto","jujutsu-kaisen","sousou-no-frieren","spy-x-family","demons-crest","bleach","death-note","magicalexplorer","mushoku-tensei-iii-isekai-ittara-honki-dasu","fool-night"):
    c,b=g(f"https://animeav1.com/media/{x}/1");s=dict(re.findall(r'\{server:"([^"]+)",url:"([^"]+)"',b))
    if x=="one-piece":print("== generos ficha",re.findall(r'genre=([a-z-]+)|slug:"([a-z-]+)"',g("https://animeav1.com/media/one-piece")[1])[:14])
    u=s.get("MP4Upload","");c,p=g(u,"https://animeav1.com/");f=re.findall(r'https?://[^"\'\s]+\.mp4[^"\'\s]*',p);o=''
    if f:
        q=subprocess.run(["ffprobe","-v","error","-user_agent",UA,"-headers","Referer: https://www.mp4upload.com/\r\n","-tls_verify","0","-show_entries","format=duration,size,bit_rate:stream=codec_name,width,height","-of","csv=p=0",[z for z in f if 'mp4upload.com:' in z or '/d/' in z or 'video' in z.split('/')[-1]][-1] if [z for z in f if 'mp4upload.com:' in z or '/d/' in z or 'video' in z.split('/')[-1]] else f[-1]],capture_output=True,text=True,timeout=60);o=q.stdout.split(),q.stderr[:120]
    fi=s.get("1Fichier","");c1,h1=g(fi) if fi else ('','');print("== ep",x,"mp4:",len(f),o,f[-1][:60],"| 1f:",re.findall(r'[^<>"]{3,80}\.(?:mp4|mkv)|[\d.,]+ (?:GB|MB|Go|Mo)',h1)[:4])
