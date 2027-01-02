/* Puente entre la app (index.html) y Windows: imita las piezas nativas que la app usa en Android */
const { contextBridge, ipcRenderer, webFrame } = require('electron');

/* páginas de los servidores dentro del reproductor web: solo la limpieza de publicidad (igual que en Android) */
if (!process.isMainFrame) {
  try {
    const src = require('fs').readFileSync(require('path').join(__dirname, 'app', 'antiads.js'), 'utf8');
    webFrame.executeJavaScript(src).catch(() => { });
  } catch (e) { }
} else {

const L = {};   // oyentes: L['Plugin:evento'] = [fn]
function on(plugin, ev, fn) {
  const k = plugin + ':' + ev; (L[k] = L[k] || []).push(fn);
  const h = { remove: async () => { L[k] = (L[k] || []).filter(f => f !== fn); } };
  const p = Promise.resolve(h); p.remove = h.remove; return p;
}
ipcRenderer.on('nx-event', (e, plugin, ev, data) => { (L[plugin + ':' + ev] || []).forEach(f => { try { f(data); } catch (x) { } }); });
const fire = (plugin, ev, data) => (L[plugin + ':' + ev] || []).forEach(f => { try { f(data); } catch (x) { } });
const ok = v => () => Promise.resolve(v || {});
const call = n => o => ipcRenderer.invoke(n, o || {});

/* la app cerrada o minimizada / botón "atrás" del mouse */
document.addEventListener('visibilitychange', () => fire('App', 'appStateChange', { isActive: !document.hidden }));
window.addEventListener('mouseup', e => { if (e.button === 3) { e.preventDefault(); fire('App', 'backButton', { canGoBack: false }); } });
/* un toque dentro del reproductor web quita el foco a la app: sirve para reconocer ventanas de publicidad */
window.addEventListener('pointerdown', () => ipcRenderer.send('tap'), true);
window.addEventListener('blur', () => ipcRenderer.send('tap'));

let DLDIR = ''; try { DLDIR = ipcRenderer.sendSync('dldir'); } catch (e) { }

const Plugins = {
  CapacitorHttp: { request: call('http') },
  App: { addListener: (ev, fn) => on('App', ev, fn), exitApp: call('exitApp'), getInfo: ok({ name: 'Animes Nexora Plus', id: 'com.nexora.animesplus.pc' }), minimizeApp: ok() },
  StatusBar: { show: ok(), hide: ok(), setStyle: ok(), setBackgroundColor: ok(), setOverlaysWebView: ok() },
  ScreenOrientation: { lock: ok(), unlock: ok(), orientation: ok({ type: 'landscape-primary' }) },
  LocalNotifications: {
    schedule: call('notify'), checkPermissions: ok({ display: 'granted' }), requestPermissions: ok({ display: 'granted' }),
    createChannel: ok(), addListener: (ev, fn) => on('LocalNotifications', ev, fn), removeAllListeners: ok()
  },
  NexoraScreen: {
    isTV: ok({ tv: false }),
    immersive: call('immersive'),
    webGet: call('webGet'),
    httpPost: call('httpPost'),
    navBlock: call('navBlock'),
    tapAt: ok(),
    dlStart: call('dlStart'), dlList: call('dlList'), dlRemove: call('dlRemove'), dlRetry: call('dlRetry'),
    openDownloads: call('dlFolder'),
    proxyPort: call('proxyPort'), updInfo: call('updInfo'), updStart: call('updStart'), updStop: call('updStop'),
    addListener: (ev, fn) => on('NexoraScreen', ev, fn)
  }
};

contextBridge.exposeInMainWorld('Capacitor', {
  isNativePlatform: () => true,
  getPlatform: () => 'electron',
  isPluginAvailable: n => !!Plugins[n],
  Plugins,
  registerPlugin: n => Plugins[n] || null,
  convertFileSrc: p => String(p || '')
});
contextBridge.exposeInMainWorld('NX_PC', true);
contextBridge.exposeInMainWorld('NX_ARCH', process.arch);
contextBridge.exposeInMainWorld('NX_DLDIR', DLDIR);
}
