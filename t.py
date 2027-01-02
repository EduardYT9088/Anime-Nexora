import subprocess,re,html
UA="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36"
def g(u,ref=""):
    r=subprocess.run(["curl","-sL","--compressed","-m","25","-A",UA,"-e",ref,"-w","\n@@%{http_code}",u],capture_output=True,text=True,errors="replace").stdout
    b,_,c=r.rpartition("\n@@");return c,html.unescape(b)
def L(u):
    c,b=g(u);return tuple(dict.fromkeys(re.findall(r'href="(/media/[^"/]+)"',b))),b
base,b=L("https://animeav1.com/catalogo?order=latest_released")
i=b.find('Shoujo');print("== shoujo en pagina",i,b[max(0,i-300):i+300].replace("\n"," ") if i>0 else '')
print("== slugs js",re.findall(r'\{[^{}]{0,80}slug:"([a-z0-9-]+)"[^{}]{0,60}\}',b)[:80])
inv,_=L("https://animeav1.com/catalogo?genre=inventado123&order=latest_released");print("== inventado igual a base",inv==base,len(inv))
for s in "accion isekai shoujo escolares escolar psicologico seinen shounen josei harem ecchi mecha magia artes-marciales militar historico musica recuentos-de-la-vida suspenso vampiros demonios superpoderes parodia samurai infantil juegos gore mitologia carreras espacial deportes terror ciencia-ficcion sobrenatural misterio fantasia".split():
    l,_=L(f"https://animeav1.com/catalogo?genre={s}&order=latest_released");print("== g",s,len(l),"IGUAL-BASE" if l==base else "filtra",[x[7:30] for x in l[:3]])
for x in ("neko-to-ryuu-2nd-season","one-piece","naruto","jujutsu-kaisen","sousou-no-frieren","spy-x-family","demons-crest","bleach","death-note"):
    c,b=g(f"https://animeav1.com/media/{x}/1");s=dict(re.findall(r'\{server:"([^"]+)",url:"([^"]+)"',b))
    if x=="one-piece":print("== generos ficha",re.findall(r'genre=([a-z-]+)|slug:"([a-z-]+)"',g("https://animeav1.com/media/one-piece")[1])[:14])
    u=s.get("MP4Upload","");c,p=g(u,"https://animeav1.com/");f=re.findall(r'https?://[^"\'\s]+\.mp4[^"\'\s]*',p);o=''
    if f:
        q=subprocess.run(["ffprobe","-v","error","-user_agent",UA,"-headers","Referer: https://www.mp4upload.com/\r\n","-tls_verify","0","-show_entries","format=duration,size,bit_rate:stream=codec_name,width,height","-of","csv=p=0",f[0]],capture_output=True,text=True,timeout=60);o=q.stdout.split(),q.stderr[:120]
    fi=s.get("1Fichier","");c1,h1=g(fi) if fi else ('','');print("== ep",x,"mp4:",len(f),o,"| 1f:",[re.sub(r'<[^>]+>','',z)[:90] for z in re.findall(r'(?:Filename|File name|Nom du fichier|Size|Taille)[^<]*</td>\s*<td[^>]*>(.*?)</td>',h1,re.S)])
