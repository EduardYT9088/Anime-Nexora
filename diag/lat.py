import re,urllib.request,base64,json
UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36'
def get(u,ref=None):
    h={'User-Agent':UA,'Accept-Language':'es-ES,es;q=0.9'}
    if ref:h['Referer']=ref
    r=urllib.request.urlopen(urllib.request.Request(u,headers=h),timeout=30);return r.status,r.geturl(),r.read().decode('utf8','ignore')
for u in ['https://latanime.org/anime/one-piece-latino','https://latanime.org/buscar?q=one+piece','https://latanime.org/animes']:
    try:
        st,fu,t=get(u);print('==',u,st,fu,len(t));open('pages/lat-'+u.split('/')[-1].split('?')[0]+'.html','w').write(t)
        if 'one-piece-latino' in u:
            eps=list(dict.fromkeys(re.findall(r'href="(https://latanime\.org/ver/[^"]+)"',t)));print('episodios',len(eps),eps[:3],eps[-3:])
        else:
            print([x for x in dict.fromkeys(re.findall(r'href="(https://latanime\.org/anime/[^"]+)"',t))][:8])
    except Exception as e:print('ERR',u,e)
for eu in ['https://latanime.org/ver/one-piece-latino-episodio-801','https://latanime.org/ver/one-piece-latino-episodio-1']:
    try:
        st,fu,t=get(eu,'https://latanime.org/');print('== ep',eu,st,len(t));open('pages/lat-ep-'+eu.split('-')[-1]+'.html','w').write(t)
        for m in re.finditer(r'<[^>]*(data-player|data-src|data-video|data-url|data-embed)="([^"]+)"[^>]*>([^<]{0,60})',t):
            v=m.group(2);d=''
            try:d=base64.b64decode(v+'==').decode('utf8','ignore')
            except Exception:pass
            print(' srv',m.group(1),repr(m.group(3).strip()),v[:80],'->',d[:120])
        for m in re.findall(r'<iframe[^>]+src="([^"]+)"',t):print(' iframe',m)
        i=t.find('player');print(' trozo:',re.sub(r'\s+',' ',t[max(0,i-300):i+1500])[:1800])
    except Exception as e:print('ERR',eu,e)
