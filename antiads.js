/* Nexora: limpieza de publicidad DENTRO de las páginas de los servidores de video.
   Se inyecta al empezar cada página que se abre dentro del reproductor web (Android: WebView, PC: Electron).
   En la app misma (ventana principal) no hace nada. */
(function () {
  try { if (window.top === window) return; } catch (e) { }
  if (window.__nxa) return; window.__nxa = 1;
  var H = location.hostname;

  /* 1) ventanas nuevas y avisos: nunca */
  var fake = function () { var nop = function () { }; return { closed: true, close: nop, focus: nop, blur: nop, postMessage: nop,
    document: { write: nop, writeln: nop, open: nop, close: nop }, location: { href: '', assign: nop, replace: nop } }; };
  try { Object.defineProperty(window, 'open', { value: fake, writable: false, configurable: false }); } catch (e) { try { window.open = fake; } catch (x) { } }
  try { if (window.Notification) { Object.defineProperty(Notification, 'requestPermission', { value: function () { return Promise.resolve('denied'); } });
    Object.defineProperty(Notification, 'permission', { get: function () { return 'denied'; } }); } } catch (e) { }
  try { if (navigator.serviceWorker) Object.defineProperty(navigator.serviceWorker, 'register', { value: function () { return Promise.reject(new Error('no')); } }); } catch (e) { }

  /* 2) enlaces que sacan del video hacia otra página */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var h = String(a.getAttribute('href') || ''); if (/^(#|javascript:)/i.test(h) || h === '') return;
    var t = (a.getAttribute('target') || '').toLowerCase();
    if (t === '_blank' || t === '_top' || t === '_parent' || (a.hostname && a.hostname !== H)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* 3) capas de publicidad: "Confirma que no eres un robot", "Permitir", premios, capas invisibles encima del video… */
  var BAIT = /no eres un robot|no soy un robot|not a robot|i.?m not a robot|confirma(r)? que no|confirm (that )?you are not|haz clic en el bot[oó]n|pulsa (en )?permitir|toca permitir|click (on )?allow|press allow|tap allow|allow notifications|permitir notificaciones|verify (that )?you are human|verifica que eres humano|you (have )?won|has ganado|felicidades,? (has|usted)|congratulations|tu (tel[eé]fono|dispositivo|celular) (est[aá]|tiene|puede)|virus|update (your )?(browser|player|flash)|actualiza (tu )?(navegador|reproductor)|descarga(r)? (la )?app|download (the )?app|install (now|the app)|continuar al video|continue to (the )?video|click (here )?to (watch|play|continue)|haz clic para (ver|continuar)/i;
  function playerBox() {
    var v = document.querySelector('video'); if (!v) return null; var b = v;
    for (var i = 0; i < 6 && b.parentElement && b.parentElement !== document.body; i++) {
      b = b.parentElement;
      var c = (b.id || '') + ' ' + (typeof b.className === 'string' ? b.className : '');
      if (/player|jw|plyr|vjs|video|dplayer|art-|clappr|fp-|mejs|fluid/i.test(c)) break;
    }
    return b;
  }
  function zi(cs) { var n = parseInt(cs.zIndex, 10); return isNaN(n) ? 0 : n; }
  function foreign(el) { if (el.tagName !== 'IFRAME' || !el.src) return false; try { return new URL(el.src, location.href).hostname !== H; } catch (e) { return false; } }
  function sweep() {
    if (!document.body) return;
    var pb = playerBox(), area = innerWidth * innerHeight;
    var els = document.body.querySelectorAll('div,section,aside,a,iframe,ins,center,form,dialog');
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (!el.isConnected) continue;
      if (pb && (pb.contains(el) || el.contains(pb))) continue;
      if (el.querySelector('video')) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'absolute' && el.tagName !== 'DIALOG') continue;
      var r = el.getBoundingClientRect(); if (r.width < 40 || r.height < 20) continue;
      var a = r.width * r.height, txt = (el.innerText || '').slice(0, 500);
      if (a >= area * 0.05 && BAIT.test(txt)) { el.remove(); continue; }
      if (a >= area * 0.25 && zi(cs) >= 1 && (parseFloat(cs.opacity) < 0.15 || el.tagName === 'A' || foreign(el))) { el.remove(); continue; }
    }
    /* páginas que borran el fondo para resaltar su anuncio */
    try { if (document.body.style.filter) document.body.style.filter = ''; if (document.documentElement.style.overflow === 'hidden' && !document.fullscreenElement) document.documentElement.style.overflow = ''; } catch (e) { }
  }
  var tm = 0; function soon() { if (tm) return; tm = setTimeout(function () { tm = 0; try { sweep(); } catch (e) { } }, 150); }
  function start() {
    try { new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
    soon(); var n = 0, iv = setInterval(function () { soon(); if (++n > 40) clearInterval(iv); }, 1500);
  }
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);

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
