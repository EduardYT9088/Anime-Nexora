import re, json, urllib.request, urllib.parse, sys
UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
def get(u,data=None,ref=None):
    h={'User-Agent':UA,'Accept-Language':'es-ES,es;q=0.9'}
    if ref:h['Referer']=ref
    if data is not None:h.update({'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest'})
    r=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode(data).encode() if data else None,headers=h),timeout=40)
    return r.geturl(),r.read().decode('utf8','ignore')
out=[]
_,sp=get('https://ww4.animeonline.ninja/?s=one+piece')
an=[x for x in dict.fromkeys(re.findall(r'href="(https?://[^"]+/online/[^"]+)"',sp)) if 'one-piece' in x and 'netflix' not in x and 'film' not in x and 'pelicula' not in x]
print('anime',an[:6])
import collections
for a in an[:6]:
    try:
        _,t=get(a);n=len(re.findall(r"href='([^']+/episodio/[^']+)'",t));print(' ',a,n)
        if n>500:an=[a];break
    except Exception as e:print(' err',a,e)
_,ap=get(an[0])
links=re.findall(r"href='([^']+/episodio/[^']+)'",ap)
cand=links[799:806]+links[1100:1104]
print('episodios',len(links),cand[:3],links[:2],links[800:802])
for eu in cand:
    ep=eu
    try:
        u,p=get(eu)
        o=re.findall(r"data-type='([^']+)' data-post='(\d+)' data-nume='([^']+)'",p)[0]
        base=re.match(r'https?://[^/]+',u).group(0)
        _,j=get(base+'/wp-admin/admin-ajax.php',{'action':'doo_player_ajax','post':o[1],'nume':o[2],'type':o[0]},ref=eu)
        emb=json.loads(j)['embed_url'];_,ms=get(emb,ref=base+'/')
        for lang in ['LAT','SUB']:
            blk=(ms.split('OD_'+lang+' ')[1] if ('OD_'+lang+' ') in ms else '').split('</div>')[0]
            for m in re.finditer(r"go_to_player\('([^']+)'\)[\s\S]*?<span>([^<]*)</span>",blk):out.append({'ep':ep,'lang':lang,'server':m.group(2),'url':m.group(1)})
        if any(re.search('gupload|zoplayer',x['url']+x['server'],re.I) for x in out):break
    except Exception as e:print('error',ep,e)
json.dump(out,open('diag/servers.json','w'));print(len(out));[print(x['lang'],x['server'],x['url']) for x in out]
