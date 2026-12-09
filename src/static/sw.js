// 앱 화면은 캐시해서 오프라인에서도 열리게 하고, data.json은 항상 최신을 먼저 시도한다.
const CACHE = 'dbdc-__VERSION__';
const SHELL = ['./', './index.html', './data.json', './manifest.webmanifest', './terms.html', './privacy.html',
  './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('data.json')) {
    // 네트워크 우선: 새 공시가 올라오면 바로 반영
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request)));
    return;
  }
  // 나머지는 캐시 우선
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
