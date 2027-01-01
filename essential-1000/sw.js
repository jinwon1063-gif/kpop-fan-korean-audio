/* Essential 1,000 PWA — Service Worker v1.1.4 (EN/JA/ES UI · 실사 1,000장 · 2,000 MP3 전체 · 재생 속도 0.8~1.2× · Write 따라쓰기·받아치기)
 * - 앱 셸/데이터/폰트: install 단계에서 precache
 * - 카드·오디오: 첫 사용 시 런타임 캐시(cache-first) + '오프라인 전체 저장' 메시지로 일괄 캐시
 */
importScripts('./precache-manifest.js');

const VERSION = self.PRECACHE_VERSION || 'ess1000-v1.1.4';
const SHELL_CACHE = VERSION + '-shell';
const ASSET_CACHE = VERSION + '-assets';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(self.PRECACHE_SHELL || ['./', './index.html']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function putIfOk(cacheName, request, response) {
  if (response && response.ok && response.status === 200 && response.type === 'basic') {
    const copy = response.clone();
    caches.open(cacheName).then((c) => c.put(request, copy)).catch(() => {});
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 페이지 이동(navigation): 네트워크 우선 → 실패 시 캐시된 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => { putIfOk(SHELL_CACHE, req, res); return res; })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // 그 외(데이터·이미지·오디오·폰트): cache-first, 없으면 네트워크 후 캐시
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => { putIfOk(ASSET_CACHE, req, res); return res; })
        .catch(() => new Response('', { status: 504, statusText: 'offline' }));
    })
  );
});

async function cacheAllAssets() {
  const cache = await caches.open(ASSET_CACHE);
  const list = self.PRECACHE_ASSETS || [];
  let done = 0;
  for (const url of list) {
    try {
      const hit = await cache.match(url);
      if (!hit) {
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok && res.status === 200) await cache.put(url, res.clone());
      }
    } catch (err) { /* 개별 실패는 무시하고 계속 */ }
    done++;
    if (done % 10 === 0 || done === list.length) {
      const clients = await self.clients.matchAll({ includeUncontrolled: true });
      for (const c of clients) c.postMessage({ type: 'CACHE_PROGRESS', done, total: list.length });
    }
  }
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  for (const c of clients) c.postMessage({ type: 'CACHE_DONE', total: list.length });
}

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'CACHE_ALL') event.waitUntil(cacheAllAssets());
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
});
