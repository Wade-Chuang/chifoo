/* 啟賦小學堂 離線快取（由 build.py 複製到 chifoo/sw.js）
 * - 網頁本身（index.html、english/）：先抓網路（最新版），斷網才用快取
 * - 有 ?v= 版本號的檔（題庫、小工具）：版本號一樣就直接用快取，換版本自動清掉舊的
 * - 其他同網站的檔（圖片、音檔、count.html…）：先給快取、背景更新
 * - 外部網站（字型、計數器、分析）不管；有 Range 的音檔請求交給瀏覽器
 * 改這個檔的行為時，把 CACHE 的版本加一，舊快取會在啟用時刪掉。
 */
const CACHE = 'chifoo-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('chifoo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function put(req, res) {
  if (!res || res.status !== 200 || res.type === 'opaque') return;
  const copy = res.clone();
  caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const base = self.registration.scope;                     // …/chifoo/
  if (!req.url.startsWith(base) || url.pathname.includes('/demo/')) return;

  // 網頁：網路優先（4 秒沒回應就先用快取）
  if (req.mode === 'navigate' || /\.html$|\/$/.test(url.pathname)) {
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fromCache = () => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match(base));
      const t = setTimeout(() => fromCache().then(r => { if (r && !done) { done = true; resolve(r); } }), 4000);
      fetch(req).then(res => {
        clearTimeout(t); put(req, res);
        if (!done) { done = true; resolve(res); }
      }).catch(() => {
        clearTimeout(t);
        fromCache().then(r => { if (!done) { done = true; resolve(r || Response.error()); } });
      });
    }));
    return;
  }

  // 有版本號：快取優先，存新版時把同一個檔的舊版本刪掉
  if (url.searchParams.has('v')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.keys().then(ks => {
          ks.forEach(k => { const ku = new URL(k.url); if (ku.pathname === url.pathname && ku.search !== url.search) c.delete(k); });
          return c.put(req, copy);
        })).catch(() => {});
      }
      return res;
    })));
    return;
  }

  // 其他：先給快取，背景更新
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => { put(req, res); return res; }).catch(() => hit);
    return hit || net;
  }));
});
