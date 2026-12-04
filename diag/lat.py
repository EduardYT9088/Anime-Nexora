import re,urllib.request,json
UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36'
def get(u):
    r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA,'Referer':'https://latanime.org/'}),timeout=30);return r.status,r.geturl(),r.read().decode('utf8','ignore')
for s in ['shuumatsu-no-walkure-latino','shuumatsu-no-walkure-2-latino','shuumatsu-no-walkure-ii-latino','shuumatsu-no-walkure-s2-latino','shuumatsu-no-walkure-iii-latino','shuumatsu-no-walkure-3-latino','shuumatsu-no-valkyrie-latino','record-of-ragnarok-latino','record-of-ragnarok-2-latino','record-of-ragnarok-ii-latino','record-of-ragnarok-iii-latino']:
    try:st,fu,t=get('https://latanime.org/anime/'+s);print('slug',s,st,fu,len(set(re.findall(r'/ver/[^"]+-episodio-\d+',t))))
    except Exception as e:print('slug',s,e)
# catálogo completo: recorrer las páginas del listado
allp={}
for pg in range(1,200):
    try:st,fu,t=get(f'https://latanime.org/animes?p={pg}')
    except Exception as e:print('pagina',pg,e);break
    links=re.findall(r'href="https://latanime\.org/anime/([^"]+)"[^>]*>',t)
    new=[l for l in dict.fromkeys(links) if l not in allp]
    for l in new:allp[l]=1
    if pg<3:print('pagina',pg,len(links),new[:5])
    if not new:print('fin en pagina',pg);break
print('total',len(allp))
json.dump(sorted(allp),open('pages/latanime-slugs.json','w'))
print([x for x in allp if re.search('walk|valk|ragna|shuumatsu',x)])
