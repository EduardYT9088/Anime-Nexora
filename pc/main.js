/* Animes Nexora Plus para PC (Windows) — misma app que el APK, con un puente que hace en la PC
   lo que en Android hace la parte nativa: conexiones sin bloqueos, verificación de Cloudflare,
   bloqueo de publicidad del reproductor web, descargas para ver sin internet y avisos. */
const { app, BrowserWindow, ipcMain, protocol, net, session, shell, Notification, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const { Readable } = require('stream');

app.setAppUserModelId('com.nexora.animesplus.pc');
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
]);
/* las páginas ven un Chrome normal (Cloudflare desconfía de "Electron" en el agente) */
app.userAgentFallback = app.userAgentFallback.replace(/\s?(Electron|animes-nexora-plus|Animes Nexora Plus)\/\S+/gi, '');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
/* PC con tarjeta de video problemática: si el proceso de gráficos se cae, la app se vuelve a abrir sin aceleración (antes no se veía nada) */
const NOGPU = (() => { try { return path.join(app.getPath('userData'), 'sin-aceleracion'); } catch (e) { return ''; } })();
try { if (NOGPU && fs.existsSync(NOGPU)) { app.disableHardwareAcceleration(); app.commandLine.appendSwitch('disable-gpu'); } } catch (e) { }
app.on('child-process-gone', (e, d) => {
  if (d && d.type === 'GPU' && d.reason !== 'clean-exit' && NOGPU) {
    try { if (!fs.existsSync(NOGPU)) { fs.writeFileSync(NOGPU, String(Date.now())); app.relaunch(); app.exit(0); } } catch (_) { }
  }
});

const APPDIR = path.join(__dirname, 'app');
const SMOKE = !!process.env.NX_SMOKE;
let win = null, DLDIR = '';

if (!SMOKE && !app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.m3u8': 'application/vnd.apple.mpegurl', '.ts': 'video/mp2t', '.m4s': 'video/iso.segment', '.bin': 'application/octet-stream', '.vtt': 'text/vtt' };

/* archivos de la app (app://nexora/...) y descargas (app://nexora/_dl/<id>/...), con soporte de saltos en el video */
async function serveFile(file, req) {
  let st;
  try { st = await fsp.stat(file); if (!st.isFile()) throw 0; } catch (e) { return new Response('No encontrado', { status: 404 }); }
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.get('range');
  const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*' };
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? +m[1] : 0, end = m && m[2] ? +m[2] : st.size - 1;
    if (m && !m[1] && m[2]) { start = Math.max(0, st.size - +m[2]); end = st.size - 1; }
    end = Math.min(end, st.size - 1);
    if (start > end) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${st.size}` } });
    return new Response(Readable.toWeb(fs.createReadStream(file, { start, end })), { status: 206,
      headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': String(end - start + 1) } });
  }
  return new Response(Readable.toWeb(fs.createReadStream(file)), { status: 200, headers: { ...base, 'Content-Length': String(st.size) } });
}
function registerApp() {
  protocol.handle('app', req => {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (p.startsWith('/_dl/')) {
      const f = path.normalize(path.join(DLDIR, p.slice(5)));
      if (!f.startsWith(DLDIR)) return new Response('', { status: 403 });
      return serveFile(f, req);
    }
    if (p === '/' || p === '') p = '/index.html';
    const f = path.normalize(path.join(APPDIR, p));
    if (!f.startsWith(APPDIR)) return new Response('', { status: 403 });
    return serveFile(f, req);
  });
}

/* ================= conexiones (lo que en Android hace CapacitorHttp) ================= */
async function httpReq(o) {
  const ctl = new AbortController();
  const tmo = setTimeout(() => ctl.abort(), (+o.connectTimeout || 15000) + (+o.readTimeout || 25000));
  const method = (o.method || 'GET').toUpperCase();
  const init = { method, headers: o.headers || {}, redirect: 'follow', signal: ctl.signal };
  if (o.data != null && method !== 'GET' && method !== 'HEAD') init.body = typeof o.data === 'string' ? o.data : JSON.stringify(o.data);
  try {
    let r;
    try { r = await net.fetch(o.url, { ...init, bypassCustomProtocolHandlers: true }); }
    catch (e) { if (ctl.signal.aborted) throw e; r = await fetch(o.url, init); }
    const text = await r.text();
    const headers = {}; r.headers.forEach((v, k) => { headers[k] = v; });
    let data = text;
    if (o.responseType === 'json') { try { data = JSON.parse(text); } catch (e) { } }
    return { status: r.status, data, headers, url: r.url || o.url };
  } finally { clearTimeout(tmo); }
}
ipcMain.handle('http', (e, o) => httpReq(o || {}));
ipcMain.handle('httpPost', (e, o) => httpReq({ url: o.url, method: 'POST', headers: o.headers, data: o.body }).then(r => ({ status: r.status, data: r.data })));

/* ================= navegador oculto para pasar Cloudflare (webGet) ================= */
function webGet(o) {
  return new Promise(resolve => {
    const url = o.url, tmo = +o.timeout || 90000, quiet = o.quiet == null ? 9000 : +o.quiet, js = o.js || null;
    const w = new BrowserWindow({ show: false, width: 520, height: 640, parent: win || undefined, autoHideMenuBar: true, backgroundColor: '#0b0a1a',
      title: 'Verificación rápida: marca la casilla para continuar', icon: path.join(APPDIR, 'icon.png'),
      webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false } });
    const wc = w.webContents; wc.setAudioMuted(true);
    wc.setWindowOpenHandler(() => ({ action: 'deny' }));
    const t0 = Date.now(); let done = false, ran = false, shown = false, chk = null, poll = null;
    const page = { title: '', data: '' };
    const finish = async res => {
      if (done) return; done = true; clearTimeout(chk); clearTimeout(poll);
      let cookie = '', curl = url;
      try { curl = wc.getURL() || url; const c = await session.defaultSession.cookies.get({ url: curl }); cookie = c.map(x => x.name + '=' + x.value).join('; '); } catch (e) { }
      const r = { title: page.title, data: page.data, url: curl, ua: app.userAgentFallback, cookie };
      if (res != null) r.result = res;
      resolve(r);
      setTimeout(() => { try { w.destroy(); } catch (e) { } }, 50);
    };
    w.on('close', () => finish('ERR cancelado'));
    const check = async () => {
      if (done) return;
      let v = null;
      try { v = await wc.executeJavaScript("(function(){var t=document.title||'',d=document.documentElement,h=d?d.outerHTML:'';var c=/just a moment|un momento|checking/i.test(t)||h.length<2000;return [t,c?h.slice(0,1500):h,document.readyState||'']})()", true); } catch (e) { }
      if (done) return;
      const [title, html, rs] = v || ['', '', 'loading'];
      page.title = title; page.data = html;
      const chal = /just a moment|un momento|checking/i.test(title) || html.length < 2000;
      const loading = !chal && rs === 'loading';
      const el = Date.now() - t0;
      if (!chal && shown) { shown = false; try { w.hide(); } catch (e) { } }
      if (chal || loading) {
        if (chal && el > quiet && !shown) { shown = true; try { w.show(); w.focus(); } catch (e) { } }
        if (el < tmo) chk = setTimeout(check, loading ? 400 : 800); else finish(null);
        return;
      }
      if (!js) { finish(null); return; }
      if (ran) return; ran = true;
      try { wc.executeJavaScript(js, true).catch(() => { }); } catch (e) { }
      const t1 = Date.now();
      const p = async () => {
        if (done) return;
        let x = null; try { x = await wc.executeJavaScript("(typeof window.__nxr==='string')?window.__nxr:null", true); } catch (e) { }
        if (done) return;
        if (typeof x === 'string') { finish(x); return; }
        if (Date.now() - t1 < 25000) poll = setTimeout(p, 400); else finish('ERR tiempo agotado');
      };
      poll = setTimeout(p, 300);
    };
    wc.on('did-start-navigation', (e, u, inPage, isMain) => { if (isMain) ran = ran && inPage; });
    wc.on('did-finish-load', () => { clearTimeout(chk); chk = setTimeout(check, 300); });
    wc.on('did-fail-load', (e, code, desc, u, isMain) => { if (isMain && code !== -3) { clearTimeout(chk); chk = setTimeout(check, 600); } });
    setTimeout(() => { if (!done) finish(null); }, tmo + 35000);
    w.loadURL(url).catch(() => { });
  });
}
ipcMain.handle('webGet', (e, o) => webGet(o || {}));

/* ================= reproductor web: bloqueo de publicidad (navBlock) ================= */
let blockNav = false, frameRoot = '', lastTap = 0, lastNote = 0;
const learned = new Set();
const VIDK = ['filemoon', 'moon', 'voe', 'wish', 'streamwish', 'dood', 'd000d', 'ok.ru', 'okru', 'mp4upload', 'yourupload', 'vidcache', 'streamtape', 'tape', 'mixdrop', 'vidhide',
  'filelions', 'lions', 'lulu', 'byse', 'uqload', 'mega', 'upstream', 'vidguard', 'streamvid', 'dropload', 'zilla', 'vidmoly', 'vidoza', 'sendvid', 'netu', 'hqq', 'waaw', 'embed', 'player',
  'stream', 'video', 'vid', 'play', 'cdn', 'hls', 'jwp', 'cloudflare', 'gstatic', 'google', 'youtube', 'animeav1', 'animeflv', 'tioanime', 'monoschinos', 'pixeldrain', 'maru', 'fembed'];
const ADK = ['doubleclick', 'googlesyndication', 'googleadservices', 'adservice', 'adsystem', 'adserver', 'adnxs', 'popads', 'popcash', 'propeller', 'onclick', 'onclkds',
  'adsterra', 'a-ads', 'exoclick', 'exosrv', 'exdynsrv', 'juicyads', 'trafficjunky', 'hilltopads', 'clickadu', 'adcash', 'monetag', 'realsrv', 'admaven', 'ad-maven', 'bidgear',
  'tsyndicate', 'taboola', 'outbrain', 'yllix', 'clickaine', 'purpleads', 'richads', 'pushads', 'notix', 'galaksion', 'mgid', 'revcontent', 'adskeeper', 'pemsrv', 'clicksgear',
  'pushnami', 'zeroredirect', 'adspyglass', 'popmyads', 'cpmrate', 'gatecpm', 'cpmgate', 'displaynetwork', 'performanceformat', 'ratecpm', 'adblockeroff', 'pushnotif', 'push-notif',
  'aliexpress', 'temu.com', 'shein', 'alibaba', '1xbet', 'melbet', 'mostbet', 'betwinner', 'bet365', 'betano', 'casino', 'stake.com', 'rushbet', 'wplay', 'codere', 'imasdk', 'adtrafficquality'];
const rootOf = h => { if (!h) return ''; const p = h.toLowerCase().split('.'); return p.length >= 2 ? p[p.length - 2] + '.' + p[p.length - 1] : h.toLowerCase(); };
const isVideoHost = h => { const l = String(h || '').toLowerCase(); return VIDK.some(k => l.includes(k)); };
/* lista grande de dominios de publicidad (HaGeZi + filtro de AdGuard DNS), igual que en el APK */
let ADSET = null;
function adList() { if (ADSET) return ADSET; ADSET = new Set(); try { fs.readFileSync(path.join(APPDIR, 'adhosts.txt'), 'utf8').split('\n').forEach(x => { x = x.trim(); if (x) ADSET.add(x); }); } catch (e) { } return ADSET; }
const inAdList = l => { const S = adList(); if (!S.size) return false; let x = l; for (;;) { if (S.has(x)) return true; const d = x.indexOf('.'); if (d < 0 || x.indexOf('.', d + 1) < 0) return false; x = x.slice(d + 1); } };
const isAdHost = h => {
  if (!h) return false; const l = h.toLowerCase();
  if (inAdList(l)) return true;
  if (ADK.some(k => l.includes(k))) return true;
  if (l.split('.').some(x => ['ads', 'ad', 'adserver', 'pop', 'popup', 'track', 'tracking'].includes(x))) return true;
  return learned.has(rootOf(l));
};
const hostOf = u => { try { return new URL(u).hostname; } catch (e) { return ''; } };
const isMedia = u => { const p = (() => { try { return new URL(u).pathname.toLowerCase(); } catch (e) { return ''; } })();
  return p.includes('/hls') || /\.(m3u8|ts|mp4|m4s|key|vtt|srt|webm|mkv)$/.test(p); };
const noteBlocked = u => { const now = Date.now(); if (now - lastNote > 4000 && win) { lastNote = now; win.webContents.send('nx-event', 'NexoraScreen', 'nxBlocked', { url: u }); } };
ipcMain.handle('navBlock', (e, o) => { blockNav = !!(o && o.on); if (o && o.host) frameRoot = rootOf(o.host); return { ok: true }; });
ipcMain.on('tap', () => { lastTap = Date.now(); });

/* ================= descargas para ver sin internet ================= */
let DL = [], dlBusy = false, dlCur = null;
const stFile = () => path.join(DLDIR, 'descargas.json');
const dirOf = id => path.join(DLDIR, String(id).replace(/[^A-Za-z0-9_-]/g, '_'));
const dlSave = () => { try { fs.writeFileSync(stFile(), JSON.stringify(DL)); } catch (e) { } };
const dlGet = id => DL.find(x => x.id === id);
function dlLoad() {
  try { DL = JSON.parse(fs.readFileSync(stFile(), 'utf8')) || []; } catch (e) { DL = []; }
  DL.forEach(x => { if (x.status === 'downloading') x.status = 'queued'; });
}
async function rmDir(d) { try { await fsp.rm(d, { recursive: true, force: true }); } catch (e) { } }
function stopped(it) { const o = dlGet(it.id); if (!o || o.status === 'canceled') throw new Error('cancelado'); }
function prog(it, done, total, bytes) {
  stopped(it);
  it.done = done; it.total = total; it.bytes = bytes; it.status = 'downloading';
  const now = Date.now(); if (!prog.t || now - prog.t > 1500) { prog.t = now; dlSave(); }
}
async function dlFetch(u, it, extra) {
  const h = { 'User-Agent': it.ua || app.userAgentFallback, ...(it.referer ? { Referer: it.referer } : {}), ...(extra || {}) };
  const r = await net.fetch(u, { headers: h, redirect: 'follow', bypassCustomProtocolHandlers: true });
  if (r.status >= 400) throw new Error('el servidor respondió ' + r.status);
  return r;
}
async function toFile(r, file, it, onChunk) {
  const part = file + '.part';
  const out = fs.createWriteStream(part, { flags: onChunk && onChunk.append ? 'a' : 'w' });
  try {
    const rd = r.body.getReader();
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      stopped(it);
      if (!out.write(Buffer.from(value))) await new Promise(res => out.once('drain', res));
      if (onChunk) onChunk(value.length);
    }
  } finally { await new Promise(res => out.end(res)); }
  await fsp.rename(part, file);
}
async function dlMp4(it, dir) {
  const f = path.join(dir, 'video.mp4'), part = f + '.part';
  let have = 0; try { have = (await fsp.stat(part)).size; } catch (e) { }
  const r = await dlFetch(it.url, it, have > 0 ? { Range: 'bytes=' + have + '-' } : null);
  const append = r.status === 206 && have > 0; if (!append) have = 0;
  const len = +r.headers.get('content-length') || 0, total = len > 0 ? len + have : 0; let done = have;
  await toFile(r, f, it, Object.assign(n => { done += n; prog(it, done, total, done); }, { append }));
  if (total > 0 && done < total) throw new Error('la descarga se cortó');
  it.bytes = (await fsp.stat(f)).size;
  return 'app://nexora/_dl/' + path.basename(dir) + '/video.mp4';
}
/* HLS: mismas reglas que en Android (NexoraDownload.java) */
const hAttr = (l, k) => { const m = new RegExp('[:,]' + k + '=("([^"]*)"|[^,]*)').exec(l); return m ? (m[2] !== undefined ? m[2] : m[1].trim()) : ''; };
function hlsVariant(txt, maxH) {
  const L = txt.split('\n'); let best = null, low = null, bestS = -1, lowS = Infinity;
  for (let i = 0; i < L.length; i++) {
    const l = L[i].trim(); if (!l.startsWith('#EXT-X-STREAM-INF')) continue;
    const m = /RESOLUTION=\d+x(\d+)/.exec(l), h = m ? +m[1] : 0;
    let u = null; for (let j = i + 1; j < L.length; j++) { const x = L[j].trim(); if (x && !x.startsWith('#')) { u = x; break; } }
    if (!u) continue;
    const c = hAttr(l, 'CODECS').toLowerCase();
    const pen = (h === 0 && c && !/avc|hvc|hev|vp0?9|av01|dvh/.test(c) ? 200000 : 0) + (c && !hAttr(l, 'AUDIO') && !/mp4a|ac-3|ec-3|opus|flac|mp3/.test(c) ? 100000 : 0);
    const v = { u, h, l };
    if (!pen && h <= maxH && h > bestS) { bestS = h; best = v; }
    if (h + pen < lowS) { lowS = h + pen; low = v; }
  }
  return best || low;
}
function hlsAudio(txt, group, lang) {
  if (!group) return null; let r = null, bs = -1;
  for (const raw of txt.split('\n')) {
    const l = raw.trim(); if (!l.startsWith('#EXT-X-MEDIA:') || hAttr(l, 'TYPE') !== 'AUDIO' || hAttr(l, 'GROUP-ID') !== group) continue;
    const lg = hAttr(l, 'LANGUAGE').toLowerCase(), nm = hAttr(l, 'NAME').toLowerCase();
    const lat = /^(es-?(419|la|lat|latam|mx|us|ar|co|cl|pe)|spa-?(419|la|lat)|lat|lat-?am)$/.test(lg) || /latin|latam|hispanoam|m[eé]xico/.test(nm);
    const es = !lat && (/^(es|spa)/.test(lg) || /espa|castell/.test(nm)), ja = /^(ja|jp)/.test(lg) || /japon|japan|日本/.test(nm);
    let sc = hAttr(l, 'DEFAULT') === 'YES' ? 2 : hAttr(l, 'AUTOSELECT') === 'YES' ? 1 : 0;
    sc += lang === 'dub' ? (lat ? 20 : es ? 10 : 0) : lang === 'cas' ? (es ? 20 : lat ? 10 : 0) : (ja ? 20 : 0);
    if (sc > bs) { bs = sc; r = { u: hAttr(l, 'URI'), name: hAttr(l, 'NAME'), lang: hAttr(l, 'LANGUAGE') }; }
  }
  return r && r.u ? r : null;
}
function hlsLocal(txt, url, pre, segs) {
  const out = [], seen = new Map(); let n = 0, k = 0;
  const put = (full, mk) => { let nm = seen.get(full); if (!nm) { nm = mk(); seen.set(full, nm); segs.push([nm, full]); } return nm; };
  for (const raw of txt.split('\n')) {
    let l = raw.trim(); if (!l) continue;
    if (l.startsWith('#EXT-X-KEY') || l.startsWith('#EXT-X-MAP')) {
      const m = /URI="([^"]+)"/.exec(l);
      if (m && !m[1].startsWith('data:')) {
        const name = put(new URL(m[1], url).href, () => pre + (l.startsWith('#EXT-X-KEY') ? 'key' : 'init') + (k++) + '.bin');
        l = l.slice(0, m.index + 5) + name + l.slice(m.index + 5 + m[1].length);
      }
      out.push(l);
    } else if (l.startsWith('#')) out.push(l);
    else { n++; out.push(put(new URL(l, url).href, () => pre + 's' + String(n).padStart(5, '0') + '.ts')); }
  }
  if (!n) throw new Error(pre ? 'la lista de sonido está vacía' : 'la lista de video está vacía');
  if (!out.includes('#EXT-X-ENDLIST')) out.push('#EXT-X-ENDLIST');
  return out.join('\n');
}
function hlsMaster(stream, au) {
  return '#EXTM3U\n#EXT-X-VERSION:6\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="nx",NAME="' + (au.name || 'Audio') + '"' + (au.lang ? ',LANGUAGE="' + au.lang + '"' : '') + ',DEFAULT=YES,AUTOSELECT=YES,URI="audio.m3u8"\n'
    + stream.replace(/,(AUDIO|SUBTITLES|CLOSED-CAPTIONS|VIDEO)=("[^"]*"|[^,]*)/g, '') + ',AUDIO="nx"\nvideo.m3u8\n';
}
async function dlHls(it, dir) {
  const segs = []; let url = it.url, txt = await (await dlFetch(url, it)).text(), aud = null, master = null;
  if (txt.includes('#EXT-X-STREAM-INF')) {
    const v = hlsVariant(txt, +it.maxH || 720); if (!v) throw new Error('lista de video sin calidades');
    /* algunos servidores mandan el sonido aparte: hay que guardar las dos cosas o el episodio queda mudo */
    const au = hlsAudio(txt, hAttr(v.l, 'AUDIO'), it.lang);
    if (au) { const ur = new URL(au.u, url).href; aud = hlsLocal(await (await dlFetch(ur, it)).text(), ur, 'a', segs); master = hlsMaster(v.l, au); }
    if (v.h) it.q = v.h + 'p';
    url = new URL(v.u, url).href; txt = await (await dlFetch(url, it)).text();
  }
  const out = hlsLocal(txt, url, '', segs);
  let bytes = 0, done = 0;
  for (const [name, su] of segs) {
    stopped(it);
    const f = path.join(dir, name);
    let ok = false; try { ok = (await fsp.stat(f)).size > 0; } catch (e) { }
    if (!ok) {
      let last = null;
      for (let t = 0; t < 3; t++) {
        try { await toFile(await dlFetch(su, it), f, it); last = null; break; }
        catch (e) { last = e; if (e.message === 'cancelado') throw e; await new Promise(r => setTimeout(r, 1500)); }
      }
      if (last) throw last;
    }
    bytes += (await fsp.stat(f)).size; done++;
    prog(it, done, segs.length, bytes);
  }
  if (master) { await fsp.writeFile(path.join(dir, 'video.m3u8'), out); await fsp.writeFile(path.join(dir, 'audio.m3u8'), aud); }
  await fsp.writeFile(path.join(dir, 'local.m3u8'), master || out);
  it.bytes = bytes;
  return 'app://nexora/_dl/' + path.basename(dir) + '/local.m3u8';
}
async function dlRun() {
  if (dlBusy) return; dlBusy = true;
  try {
    for (;;) {
      const it = DL.find(x => x.status === 'queued'); if (!it) break;
      dlCur = it.id;
      const dir = dirOf(it.id); await fsp.mkdir(dir, { recursive: true });
      it.status = 'downloading'; delete it.err; dlSave();
      try {
        let p = null; const alts = Array.isArray(it.alts) ? it.alts : [];
        for (let a = 0; p == null; a++) {
          try { p = it.kind === 'hls' ? await dlHls(it, dir) : await dlMp4(it, dir); }
          catch (e) {
            const em = String(e.message);
            if (/40[13]/.test(em) && it.referer) { it.referer = ''; a--; continue; }
            if (em === 'cancelado' || a >= alts.length || !alts[a]) throw e;
            await rmDir(dir); await fsp.mkdir(dir, { recursive: true });
            it.url = alts[a]; it.kind = /\.m3u8|\/hls|master/i.test(alts[a]) ? 'hls' : 'mp4';
          }
        }
        const now = dlGet(it.id);
        if (!now || now.status === 'canceled') { await rmDir(dir); continue; }
        Object.assign(it, { status: 'done', path: p, finished: Date.now(), done: it.total || 1 }); dlSave();
        toastNote('Descarga lista', `${it.title || ''} · ${it.sub || ''}`);
      } catch (e) {
        const now = dlGet(it.id);
        if (!now || now.status === 'canceled') { await rmDir(dir); DL = DL.filter(x => x.id !== it.id); dlSave(); continue; }
        it.err = String(e.message); it.status = 'error'; dlSave();
        toastNote('La descarga falló', `${it.title || ''} · ${it.sub || ''} · ${it.err}`);
      }
    }
  } finally { dlBusy = false; dlCur = null; }
}
ipcMain.handle('dlStart', (e, o) => {
  const it = o && o.item; if (!it || !it.id || !it.url) throw new Error('faltan datos');
  const old = dlGet(it.id); if (old && old.status !== 'error') return { ok: true, exists: true };
  DL = DL.filter(x => x.id !== it.id);
  DL.push({ ...it, status: 'queued', added: Date.now(), done: 0, total: 0, bytes: 0 }); dlSave(); dlRun();
  return { ok: true };
});
ipcMain.handle('dlList', async () => {
  let free = 0, space = 0; try { const s = await fsp.statfs(DLDIR); free = s.bavail * s.bsize; space = s.blocks * s.bsize; } catch (e) { }
  return { items: DL, free, space };
});
ipcMain.handle('dlRemove', (e, o) => {
  const id = o && o.id; if (!id) return { ok: false };
  const it = dlGet(id); if (it) it.status = 'canceled';
  DL = DL.filter(x => x.id !== id); dlSave();
  const d = dirOf(id); rmDir(d); setTimeout(() => rmDir(d), 2500);
  return { ok: true };
});
ipcMain.handle('dlRetry', (e, o) => { const it = dlGet(o && o.id); if (!it) return { ok: false }; it.status = 'queued'; delete it.err; dlSave(); dlRun(); return { ok: true }; });
ipcMain.handle('dlFolder', () => shell.openPath(DLDIR));

/* ================= avisos de Windows ================= */
function toastNote(title, body, extra) {
  try {
    if (!Notification.isSupported()) return;
    const n = new Notification({ title, body, icon: path.join(APPDIR, 'icon.png') });
    n.on('click', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); win.webContents.send('nx-event', 'LocalNotifications', 'localNotificationActionPerformed', { notification: { title, body, extra: extra || {} } }); } });
    n.show();
  } catch (e) { }
}
ipcMain.handle('notify', (e, o) => {
  (o && o.notifications || []).forEach(n => {
    const at = n.schedule && n.schedule.at ? new Date(n.schedule.at).getTime() - Date.now() : 0;
    setTimeout(() => toastNote(n.title || 'Animes Nexora Plus', n.body || '', n.extra), Math.max(0, at));
  });
  return { notifications: [] };
});

/* ================= ventana ================= */
ipcMain.handle('immersive', (e, o) => { if (win && !SMOKE) win.setFullScreen(!!(o && o.on)); return {}; });
ipcMain.handle('exitApp', () => app.quit());
ipcMain.on('dldir', e => { e.returnValue = DLDIR; });

function createWindow() {
  win = new BrowserWindow({
    width: 1320, height: 820, minWidth: 900, minHeight: 600, backgroundColor: '#09060f', show: false, autoHideMenuBar: true,
    title: 'Animes Nexora Plus', icon: path.join(APPDIR, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, nodeIntegrationInSubFrames: true, backgroundThrottling: false, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => { win.show(); });
  /* si la ventana no termina de prepararse (equipos lentos o gráficos raros), se muestra igual a los 8 s */
  setTimeout(() => { try { if (win && !win.isDestroyed() && !win.isVisible()) win.show(); } catch (e) { } }, 8000);
  const mainId = win.webContents.id;
  const ses = session.defaultSession;

  /* publicidad dentro del reproductor web */
  ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => {
    try {
      if (blockNav && d.webContentsId === mainId && d.resourceType !== 'mainFrame' && !isMedia(d.url)) {
        const h = hostOf(d.url);
        if (h && rootOf(h) !== frameRoot) {
          const AD = "data:text/html;charset=utf-8," + encodeURIComponent("<body style='background:#000'><script>try{if(parent===top)top.postMessage({nxAd:1,u:'blocked'},'*');else parent.postMessage({nxKill:1},'*')}catch(e){}</script>");
          if (isAdHost(h)) return cb(d.resourceType === 'subFrame' ? { redirectURL: AD } : { cancel: true });
          if (d.resourceType === 'subFrame' && Date.now() - lastTap < 5000 && !isVideoHost(h)) { learned.add(rootOf(h)); noteBlocked(d.url); return cb({ redirectURL: AD }); }
        }
      }
    } catch (e) { }
    cb({});
  });
  /* videos que solo se ven con el Referer de su página (MP4Upload) */
  ses.webRequest.onBeforeSendHeaders({ urls: ['*://*.mp4upload.com/*', '*://*.vidcache.net/*', '*://vidcache.net/*', '*://*.uqload.vc/*', '*://*.uqload.cx/*', '*://*.uqload.com/*', '*://*.uqload.io/*', '*://*.uqload.co/*'] }, (d, cb) => {
    /* Uqload: desde la app entrega un aviso falso de 30 s; con su Referer y sin Origin entrega el episodio */
    try { if (/uqload\./.test(new URL(d.url).hostname) && d.resourceType !== 'mainFrame' && d.resourceType !== 'subFrame') { const h = { ...d.requestHeaders, Referer: 'https://uqload.vc/' }; delete h.Origin; delete h.origin; return cb({ requestHeaders: h }) } } catch (e) { }
    try { if (/vidcache\.net$/.test(new URL(d.url).hostname)) return cb({ requestHeaders: { ...d.requestHeaders, Referer: 'https://www.yourupload.com/' } }); } catch (e) { }
    try { if (/\/d\//.test(new URL(d.url).pathname)) return cb({ requestHeaders: { ...d.requestHeaders, Referer: 'https://www.mp4upload.com/' } }); } catch (e) { }
    cb({});
  });
  /* el reproductor (hls) lee las listas de video de otros sitios: se permite como en el APK */
  ses.webRequest.onHeadersReceived({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => {
    try {
      if (d.webContentsId === mainId && (d.resourceType === 'xhr' || d.resourceType === 'media' || d.resourceType === 'other')) {
        const h = d.responseHeaders || {};
        if (!Object.keys(h).some(k => k.toLowerCase() === 'access-control-allow-origin')) return cb({ responseHeaders: { ...h, 'Access-Control-Allow-Origin': ['*'] } });
      }
    } catch (e) { }
    cb({});
  });

  /* ventanas nuevas: las de la app (actualización, enlaces) van al navegador; las de los reproductores (publicidad) se bloquean */
  win.webContents.setWindowOpenHandler(d => {
    const h = hostOf(d.url);
    if (blockNav) { if (h && rootOf(h) !== frameRoot) learned.add(rootOf(h)); noteBlocked(d.url); if (!/github|telegram|t\.me|whatsapp|youtube/i.test(h)) return { action: 'deny' }; }
    if (/^https?:/i.test(d.url)) shell.openExternal(d.url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, u) => { if (!/^app:\/\//.test(u)) { e.preventDefault(); } });
  win.webContents.on('will-frame-navigate', e => {
    try {
      if (!blockNav || e.isMainFrame) return;
      const h = hostOf(e.url); if (!h || /^(about|data|blob|javascript):/i.test(e.url)) return;
      if (rootOf(h) !== frameRoot && Date.now() - lastTap < 5000 && !isVideoHost(h)) { learned.add(rootOf(h)); noteBlocked(e.url); e.preventDefault(); }
    } catch (x) { }
  });

  /* teclas de PC: F11 pantalla completa, Ctrl +/- zoom, Ctrl+Shift+I herramientas */
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (i.control && (i.key === '+' || i.key === '=')) { win.webContents.setZoomLevel(win.webContents.getZoomLevel() + 0.5); e.preventDefault(); }
    else if (i.control && i.key === '-') { win.webContents.setZoomLevel(win.webContents.getZoomLevel() - 0.5); e.preventDefault(); }
    else if (i.control && i.key === '0') { win.webContents.setZoomLevel(0); e.preventDefault(); }
    else if (i.control && i.shift && i.key.toLowerCase() === 'i') { win.webContents.toggleDevTools(); e.preventDefault(); }
  });
  win.on('focus', () => win.webContents.send('nx-event', 'App', 'appStateChange', { isActive: true }));
  win.on('minimize', () => win.webContents.send('nx-event', 'App', 'appStateChange', { isActive: false }));
  win.on('restore', () => win.webContents.send('nx-event', 'App', 'appStateChange', { isActive: true }));

  if (SMOKE) smoke();
  win.loadURL('app://nexora/index.html');
}

/* prueba automática en GitHub: abre la app, espera el inicio y guarda lo que encontró */
function smoke() {
  const errs = [];
  win.webContents.on('console-message', (e, level, msg) => { if (level >= 3) errs.push(msg); });
  win.webContents.on('preload-error', (e, p, err) => errs.push('preload: ' + err.message));
  win.webContents.once('did-finish-load', () => setTimeout(async () => {
    let r = {};
    try {
      r = await win.webContents.executeJavaScript(`({native:!!(window.Capacitor&&Capacitor.isNativePlatform()),pc:!!window.NX_PC,
        cards:document.querySelectorAll('#v-home .card').length,hero:!!document.querySelector('#v-home .hero h1'),
        nav:getComputedStyle(document.querySelector('#nav')).width,title:document.title,ver:typeof APP_VER!=='undefined'?APP_VER:''})`, true);
    } catch (e) { r.evalError = String(e.message); }
    try { r.http = (await httpReq({ url: 'https://api.github.com/repos/EduardYT9088/Anime-Nexora', headers: { 'User-Agent': 'Nexora-App' } })).status; } catch (e) { r.http = 'ERR ' + e.message; }
    try { const p = await win.webContents.capturePage(); fs.writeFileSync(path.join(process.env.NX_SMOKE, 'pc-inicio.png'), p.toPNG()); } catch (e) { }
    r.errors = errs.slice(0, 20);
    fs.writeFileSync(path.join(process.env.NX_SMOKE, 'smoke.json'), JSON.stringify(r, null, 2));
    app.exit(0);
  }, 30000));
}

app.whenReady().then(() => {
  DLDIR = path.join(app.getPath('videos'), 'Animes Nexora Plus');
  try { fs.mkdirSync(DLDIR, { recursive: true }); } catch (e) { DLDIR = path.join(app.getPath('userData'), 'descargas'); fs.mkdirSync(DLDIR, { recursive: true }); }
  DLDIR = path.resolve(DLDIR);
  dlLoad(); registerApp(); createWindow(); setTimeout(dlRun, 4000); setTimeout(adList, 1500);
});
/* ---------- Puente local de video: MP4Upload limita la velocidad de CADA conexión, así que se piden varias partes a la vez ---------- */
const PXCH = 1 << 20, PXN = 6, PXHOST = /(^|\.)(mp4upload\.com|vidcache\.net)$/i;
let pxPort = null; const pxKey = require('crypto').randomBytes(12).toString('hex');
async function pxPart(fx, u, h, a, b, ac) {
  const d = Buffer.alloc(b - a + 1); let got = 0, err = null;
  for (let t = 0; t < 4 && got < d.length && !ac.signal.aborted; t++) {
    if (t) await new Promise(r => setTimeout(r, 300 * t));
    try {
      const r = await fx(u, { headers: { ...h, Range: `bytes=${a + got}-${b}` }, signal: ac.signal }); if (r.status !== 206) throw new Error('respondió ' + r.status);
      const rd = r.body.getReader(); for (;;) { let tm; const x = await Promise.race([rd.read(), new Promise((_, j) => { tm = setTimeout(() => { rd.cancel().catch(() => { }); j(new Error('sin datos')); }, 15000); })]).finally(() => clearTimeout(tm)); if (x.done) break; d.set(x.value.subarray(0, d.length - got), got); got += x.value.length; t = 0; if (got >= d.length) break; }
    } catch (e) { err = e; }
  }
  if (got < d.length) throw err || new Error('parte incompleta');
  return d;
}
async function pxServe(fx, q, s, u, ref) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || 'bytes=0-'); if (!m) { s.writeHead(416); return s.end(); }
  const a = +m[1]; let end = m[2] ? +m[2] : -1; const ac = new AbortController(), h = { Referer: ref, 'User-Agent': q.headers['user-agent'] || '' };
  s.on('close', () => ac.abort());
  const write = d => new Promise(r => { if (s.destroyed) return r(); if (s.write(d)) return r(); const f = () => { s.off('drain', f); s.off('close', f); r(); }; s.on('drain', f); s.on('close', f); });
  try {
    const r = await fx(u, { headers: { ...h, Range: `bytes=${a}-${end >= 0 ? Math.min(end, a + PXCH - 1) : a + PXCH - 1}` }, signal: ac.signal });
    const cr = /bytes (\d+)-(\d+)\/(\d+)/.exec(r.headers.get('content-range') || ''); if (r.status !== 206 || !cr || +cr[1] !== a) { ac.abort(); s.writeHead(r.status === 206 ? 502 : r.status); return s.end(); }
    const total = +cr[3], e0 = +cr[2], last = end >= 0 ? Math.min(end, total - 1) : total - 1;
    s.writeHead(206, { 'Content-Range': `bytes ${a}-${last}/${total}`, 'Content-Length': last - a + 1, 'Content-Type': r.headers.get('content-type') || 'video/mp4', 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*' });
    const Q = []; let next = e0 + 1; const fill = n => { while (next <= last && Q.length < n) { const x = next, y = Math.min(last, x + PXCH - 1); const p = pxPart(fx, u, h, x, y, ac); p.catch(() => { }); Q.push(p); next = y + 1; } };
    fill(PXN - 1);
    let pos = a; try { const rd = r.body.getReader(); while (pos <= e0) { const x = await rd.read(); if (x.done) break; await write(Buffer.from(x.value)); pos += x.value.length; } } catch (e) { }
    if (pos <= e0) await write(await pxPart(fx, u, h, pos, e0, ac));
    while ((Q.length || next <= last) && !s.destroyed) { fill(PXN); await write(await Q.shift()); }
    s.end();
  } catch (e) { s.destroy(); } finally { ac.abort(); }
}
/* FIN puente */
ipcMain.handle('proxyPort', () => pxPort || (pxPort = new Promise(res => {
  const sv = require('http').createServer((q, s) => {
    const p = new URL(q.url, 'http://x'), u = p.searchParams.get('u') || '', r = p.searchParams.get('r') || ''; let ok = false; try { ok = p.searchParams.get('k') === pxKey && PXHOST.test(new URL(u).hostname); } catch (e) { }
    if (!ok || q.method !== 'GET') { s.writeHead(403); return s.end(); }
    pxServe((x, o) => net.fetch(x, o), q, s, u, r);
  });
  sv.on('error', () => res({ port: 0 })); sv.listen(0, '127.0.0.1', () => res({ port: sv.address().port, key: pxKey }));
})));

/* ---------- Arreglos silenciosos: se bajan por dentro y se instalan al cerrar la app ---------- */
const UPSRC = 'https://github.com/EduardYT9088/Anime-Nexora/releases/download/';
const updDir = () => path.join(app.getPath('userData'), 'arreglo');
let updFile = '', updNow = false, updJob = null, winEnding = false;
/* la portable y las instalaciones para todos los usuarios (piden permiso de administrador) se actualizan a mano */
function updCan() {
  const la = process.env.LOCALAPPDATA || '';
  return process.platform === 'win32' && app.isPackaged && !process.env.PORTABLE_EXECUTABLE_DIR && !!la && process.execPath.toLowerCase().startsWith(la.toLowerCase() + path.sep);
}
const shaOf = f => new Promise((res, rej) => { const h = require('crypto').createHash('sha256'); fs.createReadStream(f).on('data', d => h.update(d)).on('end', () => res(h.digest('hex'))).on('error', rej); });
async function updGet(o) {
  const url = String(o.url || ''), sha = String(o.sha || '');
  if (!url.startsWith(UPSRC) || !/\.exe$/i.test(url) || !/^[0-9a-f]{64}$/.test(sha)) throw new Error('datos no válidos');
  if (!updCan()) throw new Error('este equipo no lo permite');
  const f = path.join(updDir(), sha.slice(0, 16) + '.exe');
  await fsp.mkdir(updDir(), { recursive: true });
  let ok = false; try { ok = (await shaOf(f)) === sha; } catch (e) { }
  if (!ok) {
    for (const x of await fsp.readdir(updDir())) await fsp.unlink(path.join(updDir(), x)).catch(() => { });
    const r = await net.fetch(url, { headers: { 'User-Agent': 'Nexora-App' } }); if (!r.ok || !r.body) throw new Error('el servidor respondió ' + r.status);
    await require('stream/promises').pipeline(Readable.fromWeb(r.body), fs.createWriteStream(f + '.part'));
    if ((await shaOf(f + '.part')) !== sha) { await fsp.unlink(f + '.part').catch(() => { }); throw new Error('el archivo llegó incompleto'); }
    await fsp.rename(f + '.part', f);
  }
  updFile = f;
}
ipcMain.handle('updInfo', () => ({ can: updCan(), ready: !!updFile }));
ipcMain.handle('updStart', async (e, o) => {
  if (!updJob) updJob = updGet(o || {}).finally(() => { updJob = null; });
  if (o && o.now) { await updJob; updNow = true; setTimeout(() => app.quit(), 400); } else updJob.catch(() => { });
  return { ok: true };
});
ipcMain.handle('updStop', () => { updFile = ''; return { ok: true }; });
/* al apagar Windows no se instala: quedaría a medias. Se hará la próxima vez que cierres la app */
app.on('browser-window-created', (e, w) => w.on('session-end', () => { winEnding = true; }));
app.on('quit', () => {
  if (!updFile || winEnding) return;
  try { require('child_process').spawn(updFile, ['--updated', '/S', ...(updNow ? ['--force-run'] : [])], { detached: true, stdio: 'ignore' }).unref(); } catch (e) { }
});
app.on('window-all-closed', () => app.quit());
