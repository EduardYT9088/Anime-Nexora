import subprocess,re,html,json
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36"
def g(u,ref=""):
    r=subprocess.run(["curl","-sL","--compressed","-m","25","-A",UA,"-e",ref,"-w","\n@@%{http_code}",u],capture_output=True,text=True,errors="replace").stdout
    b,_,c=r.rpartition("\n@@");return c,html.unescape(b)
c,b=g("https://animeav1.com/catalogo")
print("== cat",c,len(b))
print("== gen",sorted(set(re.findall(r'genre=([a-z0-9-]+)',b))))
m=re.search(r'genres:\s*(\[.{0,6000}?\])',b);print("== genjs",(m.group(1) if m else '')[:3500])
for s in "shoujo shojo isekai escolares escolar psicologico seinen shounen harem ecchi mecha magia artes-marciales militar historico musica recuentos-de-la-vida suspenso vampiros demonios superpoderes parodia samurai josei infantil juegos policia gore mitologia".split():
    c,b=g(f"https://animeav1.com/catalogo?genre={s}&order=latest_released");l=len(set(re.findall(r'href="(/media/[^"/]+)"',b)));t=re.search(r'([\d.,]+)\s*[Rr]esultados',b);print("== g",s,c,l,t and t.group(1))
c,h=g("https://animeav1.com/")
eps=list(dict.fromkeys(re.findall(r'href="(/media/[^"/]+/\d+)"',h)))[:10]+["/media/%s/1"%s for s in ("one-piece","naruto","jujutsu-kaisen","sousou-no-frieren","spy-x-family","death-note","bleach","dragon-ball-z")]
for e in eps:
    c,b=g("https://animeav1.com"+e)
    s=re.findall(r'\{server:"([^"]+)",url:"([^"]+)"',b);print("== ep",e,c,sorted(set(x[0] for x in s)))
    for n,u in dict(s).items():
        if "mp4upload" in u:
            c2,p=g(u,"https://animeav1.com/");print("==   mp4u",c2,re.findall(r'(?:height|width|label|HD)["\']?\s*[:=]\s*["\']?(\w+)',p)[:8],re.findall(r'(\d{3,4})p',p)[:5])
        elif "zilla" in u:
            c2,p=g(u.replace("/play/","/m3u8/"),u);print("==   hls",c2,re.findall(r'RESOLUTION=\S+|EXT-X-TARGETDURATION:\d+',p)[:4]);c3,p=g(u,"https://animeav1.com/");print("==   play",c3,re.findall(r'(\d{3,4}p|1080|720)',p)[:5])
        else:
            c2,p=g(u,"https://animeav1.com/");print("==  ",n,c2,u.split('/')[2],re.findall(r'(\d{3,4}p|\d{3,4}x\d{3,4})',p)[:6])
