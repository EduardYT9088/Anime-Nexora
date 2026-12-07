import re, json, time, html, urllib.request
UA='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36'
def get(u):
    for _ in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40).read().decode('utf8','ignore')
        except Exception as e: err=e; time.sleep(3)
    raise err
items={}
for g in ['ecchi']:
    p=1;last=1
    while p<=last and p<=60:
        h=get(f'https://animeav1.com/catalogo?genre={g}&page={p}')
        m=re.search(r'totalPages:(\d+)',h); last=int(m.group(1)) if m else 1
        for s,t in re.findall(r'href="/media/([a-z0-9-]+)"><span class="sr-only">Ver ([^<]+)</span>',h):
            items[s]=html.unescape(t).strip()
        p+=1; time.sleep(.5)
    print(g,len(items))
if len(items)<100: raise SystemExit('muy pocos resultados: no se publica')
json.dump({'v':1,'at':int(time.time()),'i':[[t,s] for s,t in items.items()]},open('adultos.json','w'),ensure_ascii=False,separators=(',',':'))
print('total',len(items))
