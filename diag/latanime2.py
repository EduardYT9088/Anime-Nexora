# Lista de Latanime con nombres: dirección (slug), nombre en inglés, nombre japonés (romaji), año y episodios.
# Así la app encuentra el Latino (y el Castellano) aunque la dirección de Latanime esté en inglés.
import re, json, time, html, urllib.request, concurrent.futures as cf
UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
def get(u, tries=4):
    err = None
    for k in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA, 'Referer': 'https://latanime.org/'}), timeout=40)
            return r.read().decode('utf8', 'ignore')
        except Exception as e:
            err = e; time.sleep(3 + 4 * k)
    raise err
seen = {}
for p in range(1, 400):
    try: h = get(f'https://latanime.org/animes?p={p}')
    except Exception as e: print('página', p, e); break
    new = [s for s in dict.fromkeys(re.findall(r'href="https://latanime\.org/anime/([^"]+)"', h)) if s not in seen]
    if not new: break
    for s in new: seen[s] = 1
    time.sleep(0.3)
lat = sorted(s for s in seen if s.endswith('-latino'))
cas = sorted(s for s in seen if s.endswith('-castellano'))
print(len(seen), 'animes,', len(lat), 'Latino,', len(cas), 'Castellano')
if len(lat) < 200: raise SystemExit('Muy pocos resultados (¿bloqueo?): no se publica la lista')
prev = {}
try:
    prev = json.loads(urllib.request.urlopen('https://raw.githubusercontent.com/EduardYT9088/Anime-Nexora/datos-latanime2/latanime2.json', timeout=40).read()).get('t', {})
except Exception as e: print('sin lista anterior', e)
year = time.gmtime().tm_year
clean = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', x or ''))).strip()
def info(s):
    h = get(f'https://latanime.org/anime/{s}')
    t = clean((re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S) or [None, ''])[1])
    a = clean((re.search(r'<p class="fs-6 text-light opacity-75 mb-2">(.*?)</p>', h, re.S) or [None, ''])[1])
    t = re.sub(r'\s+(Latino|Castellano)$', '', t, flags=re.I)
    a = re.sub(r'\s+(Audio\s+)?(Latino|Castellano|Español)$', '', a, flags=re.I)
    y = re.search(r'Estreno:[^<]*?(\d{4})', h); e = re.search(r'Episodios:\s*(\d+)', h)
    return s, [t, a, int(y.group(1)) if y else 0, int(e.group(1)) if e else 0]
todo = [s for s in lat + cas if s not in prev or (prev[s][2] or 0) >= year - 1 or not prev[s][1]]
print('páginas a leer:', len(todo))
t = {s: prev[s] for s in lat + cas if s in prev}
fails = 0
with cf.ThreadPoolExecutor(3) as ex:
    for f in cf.as_completed([ex.submit(info, s) for s in todo]):
        try: s, v = f.result(); t[s] = v
        except Exception as e: fails += 1
print('fallaron', fails)
json.dump({'v': 2, 'at': int(time.time()), 'i': lat, 'c': cas, 't': t}, open('latanime2.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('con nombre:', sum(1 for s in lat + cas if s in t and t[s][1]))
