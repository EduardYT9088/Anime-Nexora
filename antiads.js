/* Nexora: limpieza de publicidad DENTRO de las páginas de los servidores de video.
   Se inyecta al empezar cada página que se abre dentro del reproductor web (Android: WebView, PC: Electron).
   En la app misma (ventana principal) no hace nada. */
(function () {
  try { if (window.top === window) return; } catch (e) { }
  if (window.__nxa) return; window.__nxa = 1;
  var H = location.hostname;

  /* 1) ventanas nuevas y avisos: nunca */
  /* la ventana "se abre" para el servidor (así su botón de play sigue funcionando), pero no se abre nada de verdad */
  var fake = function () {
    var nop = function () { }, w = { closed: false, opener: window, name: '', length: 0, focus: nop, blur: nop, postMessage: nop, moveTo: nop, resizeTo: nop, scrollTo: nop, stop: nop, print: nop,
      addEventListener: nop, removeEventListener: nop, setTimeout: function () { return 0; }, document: { write: nop, writeln: nop, open: nop, close: nop, body: null, readyState: 'complete' },
      location: { href: 'about:blank', assign: nop, replace: nop, reload: nop } };
    w.close = function () { w.closed = true; }; w.self = w; w.window = w; w.top = w;
    return w;
  };
  try { Object.defineProperty(window, 'open', { value: fake, writable: false, configurable: false }); } catch (e) { try { window.open = fake; } catch (x) { } }
  /* truco de la publicidad: crear un cuadro vacío y abrir la ventana desde él; también se tapa ahí */
  try {
    var cwd = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentWindow');
    Object.defineProperty(HTMLIFrameElement.prototype, 'contentWindow', { configurable: true, get: function () {
      var w = cwd.get.call(this);
      try { if (w && w.open !== fake) Object.defineProperty(w, 'open', { value: fake, writable: false, configurable: false }); } catch (e) { }
      return w; } });
  } catch (e) { }
  try { if (window.Notification) { Object.defineProperty(Notification, 'requestPermission', { value: function () { return Promise.resolve('denied'); } });
    Object.defineProperty(Notification, 'permission', { get: function () { return 'denied'; } }); } } catch (e) { }
  try { if (navigator.serviceWorker) Object.defineProperty(navigator.serviceWorker, 'register', { value: function () { return Promise.reject(new Error('no')); } }); } catch (e) { }

  /* las capas de publicidad suelen esconderse en "shadow DOM" cerrado: se fuerza abierto para poder verlas y quitarlas */
  try { var aS = Element.prototype.attachShadow; Element.prototype.attachShadow = function (o) { var r = aS.call(this, Object.assign({}, o || {}, { mode: 'open' })); try { this.__nxs = 1; } catch (e) { } return r; }; } catch (e) { }
  try { var aC = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { var t = (this.getAttribute('target') || '').toLowerCase(); if (t === '_blank' || t === '_top' || t === '_parent' || (this.hostname && this.hostname !== H)) return; return aC.call(this); }; } catch (e) { }
  try { var fS = HTMLFormElement.prototype.submit; HTMLFormElement.prototype.submit = function () { var t = (this.getAttribute('target') || '').toLowerCase(); if (t === '_blank' || t === '_top') return; return fS.call(this); }; } catch (e) { }
  /* 2) enlaces que sacan del video hacia otra página */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var h = String(a.getAttribute('href') || ''); if (/^(#|javascript:)/i.test(h) || h === '') return;
    var t = (a.getAttribute('target') || '').toLowerCase();
    if (t === '_blank' || t === '_top' || t === '_parent' || (a.hostname && a.hostname !== H)) { e.preventDefault(); }
  }, true);

  /* 3) capas de publicidad: "Confirma que no eres un robot", "Permitir", premios, capas invisibles encima del video… */
  var BAIT = /(clic|click|toca|pulsa|presiona|tap|press)[^.]{0,25}["“'«]?\s*(permitir|allow)|mayor de (18|edad)|over 18|18\+? (años|years)|are you 18|eres mayor|permitir si no eres|haz clic en permitir|e-?captcha|click allow if|allow if you are|no eres un robot|no soy un robot|not a robot|i.?m not a robot|confirma(r)? que no|confirm (that )?you are not|haz clic en el bot[oó]n|pulsa (en )?permitir|toca permitir|click (on )?allow|press allow|tap allow|allow notifications|permitir notificaciones|verify (that )?you are human|verifica que eres humano|you (have )?won|has ganado|felicidades,? (has|usted)|congratulations|tu (tel[eé]fono|dispositivo|celular) (est[aá]|tiene|puede)|virus|update (your )?(browser|player|flash)|actualiza (tu )?(navegador|reproductor)|descarga(r)? (la )?app|download (the )?app|install (now|the app)|continuar al video|continue to (the )?video|click (here )?to (watch|play|continue)|haz clic para (ver|continuar)/i;
  function playerBox() {
    var v = document.querySelector('video'); if (!v) return null; var b = v;
    for (var i = 0; i < 6 && b.parentElement && b.parentElement !== document.body; i++) {
      b = b.parentElement;
      var c = (b.id || '') + ' ' + (typeof b.className === 'string' ? b.className : '');
      if (/player|jw|plyr|vjs|video|dplayer|art-|clappr|fp-|mejs|fluid/i.test(c)) break;
    }
    return b;
  }
  function deepText(el) {
    var t = el.innerText || '';
    try { if (el.shadowRoot) t += ' ' + el.shadowRoot.textContent; var q = el.querySelectorAll('*'); for (var i = 0; i < q.length && i < 400; i++) if (q[i].shadowRoot) t += ' ' + q[i].shadowRoot.textContent; } catch (e) { }
    return t;
  }
  function zi(cs) { var n = parseInt(cs.zIndex, 10); return isNaN(n) ? 0 : n; }
  function foreign(el) { if (el.tagName !== 'IFRAME' || !el.src) return false; try { return new URL(el.src, location.href).hostname !== H; } catch (e) { return false; } }
  function sweep() {
    if (!document.body) return;
    var pb = playerBox() || document.querySelector('.jwplayer,.plyr,.video-js,.art-video-player,#vplayer,#player,[id*=player i],[class*=player i]'), area = innerWidth * innerHeight;
    var els = document.body.querySelectorAll('div,section,aside,a,iframe,ins,center,form,dialog,body > *,html > *');
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (!el.isConnected) continue;
      if (pb && (pb.contains(el) || el.contains(pb))) continue;
      if (el.querySelector('video')) continue;
      /* cuadros sin dirección (about:blank) que la publicidad llena por dentro */
      if (el.tagName === 'IFRAME') { try { var cd = el.contentDocument; if (cd && cd.body && !cd.querySelector('video') && TRAP.test(deepText(cd.body).slice(0, 2000))) { el.remove(); continue; } } catch (e) { } }
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'absolute' && el.tagName !== 'DIALOG') continue;
      var r = el.getBoundingClientRect(); if (r.width < 40 || r.height < 20) continue;
      var a = r.width * r.height, txt = deepText(el).slice(0, 800);
      if (a >= area * 0.05 && BAIT.test(txt)) { el.remove(); continue; }
      if (a >= area * 0.25 && zi(cs) >= 1 && (parseFloat(cs.opacity) < 0.15 || el.tagName === 'A' || (foreign(el) && !/embed|player|video|\/e\//i.test(el.src)))) { el.remove(); continue; }
      /* capa transparente y vacía encima de la página (solo sirve para robar el toque y abrir publicidad) */
      if (a >= area * 0.25 && zi(cs) >= 1 && !txt.trim() && !el.querySelector('img,video,canvas,svg,iframe,picture,input,button,select,textarea') &&
          (cs.backgroundImage === 'none' || !cs.backgroundImage) && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor)) { el.remove(); continue; }
      /* capas gigantes por encima de todo, fuera del reproductor, hechas con etiquetas propias o sombras (típico de anuncios) */
      if (a >= area * 0.3 && zi(cs) >= 1000 && (el.tagName.indexOf('-') > 0 || el.shadowRoot || el.__nxs)) { el.remove(); continue; }
      /* burbujas y banners flotantes (fijos en una esquina, por encima de todo) fuera del reproductor */
      if (cs.position === 'fixed' && zi(cs) >= 999 && a < area * 0.25) { el.remove(); continue; }
    }
    /* "Skip Ad" / "Saltar anuncio": se pulsa solo en cuanto aparece */
    try {
      var sk = document.querySelectorAll('button,a,div,span');
      for (var j = 0; j < sk.length && j < 3000; j++) {
        var x = sk[j]; if (x.children.length > 3) continue;
        var tt = (x.textContent || '').trim();
        var tw = tt.replace(/[^a-záéíóúñ ]/gi, '').trim();
        if (tt.length < 40 && /^(skip|skip ad|skip ads|saltar anuncio|saltar publicidad|omitir anuncio|omitir|close ad|cerrar anuncio)$/i.test(tw) && x.offsetParent) { x.click(); }
      }
      var av = document.querySelectorAll('.ima-ad-container video,.jw-ad video,.vjs-ad-playing video,[class*=preroll] video,[id*=preroll] video,[class*=vast] video');
      for (var k = 0; k < av.length; k++) { try { if (av[k].duration && isFinite(av[k].duration)) av[k].currentTime = av[k].duration; av[k].muted = true; } catch (e) { } }
    } catch (e) { }
    /* páginas que borran el fondo para resaltar su anuncio */
    try { if (document.body.style.filter) document.body.style.filter = ''; if (document.documentElement.style.overflow === 'hidden' && !document.fullscreenElement) document.documentElement.style.overflow = ''; } catch (e) { }
  }
  var tm = 0; function soon() { if (tm) return; tm = setTimeout(function () { tm = 0; try { sweep(); } catch (e) { } }, 150); }
  function css() {
    try {
      var st = document.createElement('style');
      st.textContent = '.ima-ad-container,.adsbygoogle,ins.adsbygoogle,[id^=google_ads],[id*=ScriptRoot],.jw-plugin-vast,.vast-blocker,[class*=popunder],[id*=popunder],[class*=adsbox],[id*=adsbox],[class^=ad-overlay],[id^=ad-overlay]{display:none!important;pointer-events:none!important}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) { }
  }
  function start() {
    css();
    try { new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
    soon(); var n = 0, iv = setInterval(function () { soon(); if (++n > 40) clearInterval(iv); }, 1500);
  }
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
  /* muchas páginas gastan el primer toque en abrir publicidad: se les da un toque falso para que el del usuario vaya directo al video */
  var pre = function () { try { if (document.body) document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); } catch (e) { } };
  setTimeout(pre, 900); setTimeout(pre, 2600);

  /* 3b) página completa de trampa (sin video): se oculta y se avisa para quitarla */
  var TRAP = /(clic|click|toca|pulsa|presiona|tap|press)[^.]{0,25}["“'«]?\s*(permitir|allow)|mayor de (18|edad)|over 18|18\+? (años|years)|are you 18|eres mayor|permitir si no eres|haz clic en permitir|no eres un robot|no soy un robot|not a robot|click allow|press allow|e-?captcha|allow notifications|permitir notificaciones/i;
  var trapped = false;
  function trapCheck() {
    if (trapped || !document.body) return;
    if (document.querySelector('video')) return;
    var t = deepText(document.body).slice(0, 3000) + ' ' + document.title;
    if (!TRAP.test(t)) return;
    trapped = true;
    try { document.documentElement.style.setProperty('display', 'none', 'important'); } catch (e) { }
    try {
      if (window.parent === window.top) window.top.postMessage({ nxAd: 1, u: location.href }, '*');   // el reproductor web completo se fue a publicidad
      else window.parent.postMessage({ nxKill: 1 }, '*');                                              // un cuadro de publicidad dentro del servidor
    } catch (e) { }
  }
  /* la página del servidor quita los cuadros de publicidad que avisan que son trampa */
  window.addEventListener('message', function (e) {
    if (!e.data || e.data.nxKill !== 1) return;
    var fs = document.querySelectorAll('iframe');
    for (var i = 0; i < fs.length; i++) if (fs[i].contentWindow === e.source) { fs[i].remove(); break; }
  });
  var tc = 0; (function tl() { try { trapCheck(); } catch (e) { } if (!trapped && ++tc < 30) setTimeout(tl, 700); })();

  /* 3c) el reproductor web completo le dice a la app en qué sitio quedó y si tiene video */
  try {
    if (window.parent === window.top) {
      var here = function () { try { window.top.postMessage({ nxHere: 1, u: location.href, v: !!document.querySelector('video,canvas,object,embed') || !!document.querySelector('iframe') }, '*'); } catch (e) { } };
      setTimeout(here, 1500); setTimeout(here, 4000);
    }
  } catch (e) { }

  /* 4) "File is no longer available": se avisa a la app para que pase sola al siguiente servidor */
  var DEAD = /no longer available|has been deleted|was deleted|been removed|file (is )?(not found|removed|expired)|video (not found|has been removed|is unavailable|was removed)|archivo (no existe|eliminado|no disponible)|el video (no existe|fue eliminado|ha sido eliminado)|this video (is|has been) (deleted|removed|private)|file was deleted|video unavailable|video no disponible/i;
  var dn = 0;
  function dead() {
    dn++;
    var b = document.body ? (document.body.innerText || '') : '', v = document.querySelector('video');
    var playing = v && (v.readyState > 1 || (v.currentTime || 0) > 0);
    if (!playing && b.length < 800 && DEAD.test(b + ' ' + document.title)) { try { window.top.postMessage({ nxDead: 1, u: location.href }, '*'); } catch (e) { } return; }
    if (dn < 8) setTimeout(dead, 1500);
  }
  setTimeout(dead, 1200);
})();
