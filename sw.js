/* 리플룬 서비스 워커 — 항상 새 버전을 먼저 받고, 인터넷이 안 될 때만 저장본을 보여줌 */
const CACHE = 'riplune-v4';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon/favicon.svg', 'icon/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase·날씨 요청은 건드리지 않음
  if (url.pathname.endsWith('.mp3')) return; // 음악은 브라우저가 나눠 받으므로 그대로 둠
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' })
        .then(m => m || (e.request.mode === 'navigate' ? caches.match('index.html') : Promise.reject(new Error('offline'))))
    )
  );
});
