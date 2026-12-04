import re,urllib.request
UA='Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36'
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=30).read().decode('utf8','ignore')
t=get('https://latanime.org/js/index.js?v=3.1');i=t.find('buscar_ajax');print(t[i-400:i+900])
t=get('https://latanime.org/js/app.js?v=2.7');i=t.find('buscar_ajax');print(t[i-600:i+500])
