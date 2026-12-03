import re, json, urllib.request, urllib.parse, sys
UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
def get(u,data=None,ref=None):
    h={'User-Agent':UA,'Accept-Language':'es-ES,es;q=0.9'}
    if ref:h['Referer']=ref
    if data is not None:h.update({'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest'})
    r=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode(data).encode() if data else None,headers=h),timeout=40)
    return r.geturl(),r.read().decode('utf8','ignore')
out=[]
for ep in ['one-piece-cap-802','one-piece-cap-801']:
    try:
        eu='https://ww4.animeonline.ninja/episodio/%s/'%ep;u,p=get(eu)
        o=re.findall(r"data-type='([^']+)' data-post='(\d+)' data-nume='([^']+)'",p)[0]
        base=re.match(r'https?://[^/]+',u).group(0)
        _,j=get(base+'/wp-admin/admin-ajax.php',{'action':'doo_player_ajax','post':o[1],'nume':o[2],'type':o[0]},ref=eu)
        emb=json.loads(j)['embed_url'];_,ms=get(emb,ref=base+'/')
        for lang in ['LAT','SUB']:
            blk=(ms.split('OD_'+lang+' ')[1] if ('OD_'+lang+' ') in ms else '').split('</div>')[0]
            for m in re.finditer(r"go_to_player\('([^']+)'\)[\s\S]*?<span>([^<]*)</span>",blk):out.append({'ep':ep,'lang':lang,'server':m.group(2),'url':m.group(1)})
        if out:break
    except Exception as e:print('error',ep,e)
json.dump(out,open('diag/servers.json','w'));print(len(out));[print(x['lang'],x['server'],x['url']) for x in out]
