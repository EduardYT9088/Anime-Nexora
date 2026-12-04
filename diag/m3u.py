import json,re,urllib.request
UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36'
L=json.load(open('diag/servers.json'));zo=[x for x in L if re.search('gupload|zoplayer',x['url']+x['server'],re.I)]
print('zo',zo[:2])
def get(u,ref=None,n=None):
    h={'User-Agent':UA}
    if ref:h['Referer']=ref
    r=urllib.request.urlopen(urllib.request.Request(u,headers=h),timeout=40)
    b=r.read(n) if n else r.read()
    return r.status,r.geturl(),dict(r.headers),b
if zo:
    st,fu,hd,b=get(zo[0]['url']);t=b.decode('utf8','ignore')
    print('embed',st,fu,len(t))
    ids=set(re.findall(r'/e/hls/([a-z0-9]+)/',t))|set(re.findall(r'gupload\.site/(?:data/)?e/([a-z0-9]+)',fu+t))
    print('ids',ids)
    for m in re.findall(r'<iframe[^>]+src="([^"]+)"',t)[:5]:print('iframe',m)
    for i in ids:
        for ref in ['https://gupload.site/','https://gupload.site/data/e/'+i,None]:
            for q in ['720p.m3u8','master.m3u8','480p.m3u8']:
                try:
                    st,u2,h2,b2=get('https://gupload.site/data/e/hls/%s/%s'%(i,q),ref)
                    print('m3u8',q,'ref',ref,st,h2.get('Content-Type'),len(b2));print(b2.decode('utf8','ignore')[:600])
                    seg=[l for l in b2.decode('utf8','ignore').splitlines() if l and not l.startswith('#')]
                    if seg:
                        su=seg[0] if seg[0].startswith('http') else 'https://gupload.site/data/e/hls/%s/%s'%(i,seg[0])
                        st,u3,h3,b3=get(su,ref,4096)
                        print('seg',su,st,h3.get('Content-Type'),h3.get('Access-Control-Allow-Origin'),b3[:48].hex())
                        k=b3.find(b'\x47');print('primer 0x47 en',k,'ts?',all(b3[k+188*j]==0x47 for j in range(5)) if k>=0 and k+188*5<len(b3) else '?')
                        ff=b3.find(b'\xff\xd9');print('fin jpeg en',ff)
                except Exception as e:print('m3u8',q,'ref',ref,'ERR',e)
    m=re.findall(r'<script[^>]+src="([^"]*player[^"]*)"',t);print('scripts',m)
    for s in m[:3]:
        try:
            u=s if s.startswith('http') else 'https://gupload.site'+s;st,_,_,bb=get(u,'https://gupload.site/');js=bb.decode('utf8','ignore')
            print('JS',u,len(js))
            for k in re.finditer(r'.{0,160}(m3u8|loadSource|\.jpg|xhrSetup|fLoader|pLoader|slice|subarray).{0,160}',js):print('  >',k.group(0)[:330])
        except Exception as e:print('js err',e)
