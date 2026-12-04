import re,urllib.request,http.cookiejar,json
UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36'
cj=http.cookiejar.CookieJar();op=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
def get(u,h2={},data=None):
    h={'User-Agent':UA,'Accept-Language':'es-ES,es;q=0.9','Accept':'text/html,application/xhtml+xml,*/*'};h.update(h2)
    r=op.open(urllib.request.Request(u,headers=h,data=data),timeout=30);return r.status,r.geturl(),r.read().decode('utf8','ignore')
st,_,home=get('https://latanime.org/');print('home',st,len(home))
tok=(re.search(r'csrf-token" content="([^"]+)"',home) or [None,''])[1]
for js in ['https://latanime.org/js/app.js?v=2.7','https://latanime.org/js/index.js?v=3.1']:
    try:
        st,_,t=get(js);print('==',js,len(t))
        for m in re.finditer(r'.{0,250}(buscar|search|ajax|\$\.post|\$\.get|fetch\(|url\s*:).{0,250}',t):print('  >',m.group(0).replace('\n',' ')[:500])
    except Exception as e:print('ERR',js,e)
tests=[('GET','https://latanime.org/buscar?q=one+piece',{'Referer':'https://latanime.org/'}),
       ('GET','https://latanime.org/buscar?q=one%20piece',{'Referer':'https://latanime.org/','X-Requested-With':'XMLHttpRequest'}),
       ('GET','https://latanime.org/animes?q=one+piece',{'Referer':'https://latanime.org/'}),
       ('GET','https://latanime.org/animes?fecha=false&genero=false&letra=false&q=naruto',{})]
for m,u,h in tests:
    try:st,fu,t=get(u,h);print('==',u,st,len(t),[x for x in dict.fromkeys(re.findall(r'href="(https://latanime\.org/anime/[^"]+)"',t))][:10])
    except Exception as e:print('ERR',u,e)
for path in ['buscar_ajax','search_ajax','api/search','search']:
    for meth in ['POST','GET']:
        try:
            u='https://latanime.org/'+path+('?q=one+piece' if meth=='GET' else '')
            st,fu,t=get(u,{'X-Requested-With':'XMLHttpRequest','X-CSRF-TOKEN':tok,'Referer':'https://latanime.org/','Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','Accept':'*/*'},data=(b'q=one+piece&_token='+tok.encode()) if meth=='POST' else None)
            print('==',meth,u,st,len(t),t[:400].replace('\n',' '))
        except Exception as e:print('ERR',meth,path,e)
# otros animes: slug latino adivinado
for s in ['naruto-shippuden-latino','dragon-ball-z-latino','black-clover-latino','jujutsu-kaisen-latino','demon-slayer-latino','kimetsu-no-yaiba-latino','solo-leveling-latino']:
    try:st,fu,t=get('https://latanime.org/anime/'+s);print('slug',s,st,len(re.findall(r'href="https://latanime\.org/ver/',t)))
    except Exception as e:print('slug',s,e)
