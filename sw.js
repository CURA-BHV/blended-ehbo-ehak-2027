// Offline: alles wordt bij de eerste keer openen bewaard. Met internet haalt de app
// steeds de nieuwste versie op (netwerk eerst), zonder internet gebruikt hij de bewaarde.
const CACHE = 'hulproute-v3';
const BESTANDEN = [
  './', 'index.html', 'css/app.css', 'js/app.js', 'js/inhoud.js', 'js/opslag.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/rokkitt-latin-700.woff2', 'fonts/open-sans-latin.woff2',
  'inhoud/ehak-kinderopvang.md', 'inhoud/ehak-school-bso.md',
  'inhoud/ehbo-kantoor-publiek.md', 'inhoud/ehbo-zorg.md',
  'inhoud/ehbo-productie-techniek-lab.md', 'inhoud/ehbo-kinderen.md',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && !k.startsWith('hulproute-fonts')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  // Lettertypes van Google: eenmaal ophalen en bewaren.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('hulproute-fonts').then(async c => {
      const bewaard = await c.match(e.request);
      if (bewaard) return bewaard;
      const antwoord = await fetch(e.request);
      if (antwoord.ok || antwoord.type === 'opaque') c.put(e.request, antwoord.clone());
      return antwoord;
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // Eigen bestanden: netwerk eerst, bewaarde versie als er geen internet is.
  e.respondWith(fetch(e.request).then(antwoord => {
    if (antwoord.ok) {
      const kopie = antwoord.clone();
      caches.open(CACHE).then(c => c.put(e.request, kopie));
    }
    return antwoord;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })
    .then(r => r || caches.match('index.html'))));
});
