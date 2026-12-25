// 앱으로 설치했을 때 쓰는 일꾼. 게임은 늘 새 것을 먼저 받고(새로 공개하면 다음에 열 때 바로 바뀐다), 인터넷이 없거나 5초 넘게 답이 없으면 지난번에 받은 것을 연다.
// 저장(localStorage)은 건드리지 않는다. delight0422.github.io의 다른 게임 보관함도 지우지 않게 이름 앞에 saessak-을 붙인다
const C = 'saessak-1', F = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('saessak-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  const page = q.mode === 'navigate', key = page ? './' : q; if (page && !/\/(index\.html)?$/.test(u.pathname)) return;
  const old = () => caches.open(C).then(c => c.match(key)).catch(() => {}); let kept; // 보관함을 못 열어도 멈추지 않게
  const net = fetch(page ? new Request(u.origin + u.pathname, { cache: 'no-cache' }) : q).then(r => { if (!r.ok) throw r; const k = r.clone(); kept = caches.open(C).then(c => c.put(key, k)); return r; });
  e.waitUntil(net.then(() => kept).catch(() => {})); // 5초가 지나 옛 판을 열었어도 끝까지 받아서 다음에는 새 판이 열리게
  e.respondWith(new Promise((yes, no) => {
    const t = page && setTimeout(() => old().then(r => r && yes(r)), 5000);
    net.then(yes, x => old().then(r => r ? yes(r) : x instanceof Response ? yes(x) : no(x))).finally(() => clearTimeout(t));
  }));
});
