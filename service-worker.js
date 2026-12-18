/* service-worker.js — offline de verdade.
   • Arquivos do jogo: rede primeiro (nunca serve versão velha), cache só como reserva offline.
   • Recursos de terceiros (script do Tailwind e fontes): guardados na instalação e revalidados em segundo plano,
     então o jogo abre com a aparência correta mesmo sem internet depois da primeira visita online. */
const CACHE_NAME = 'wojak-escalada-v24';
const THIRD_CACHE = 'wojak-terceiros-v1';
const CORE = ['./', './index.html', './style.css', './upgrade.css', './manifest.json', './privacidade.html', './termos.html', './core.js', './art.js', './sound.js', './data.js', './state.js', './engine.js', './tasks.js', './shop.js', './pomodoro.js', './render.js', './ui.js', './themes.js', './contract.js', './heatmap.js', './juice.js', './character-art.js', './task-form.js', './economy.js', './profile.js', './relics.js', './cards.js', './ranking.js', './boss.js', './today.js', './onboarding.js', './save.js', './a11y.js', './supabase-config.js', './auth.js', './ranking-online.js'];
// Arte do jogo (20 cartas + 20 retratos + ícones): guardada na instalação para o jogo ser completo offline
const ART_IDS = ['chorume', 'cafe', 'madrugada', 'amanhecer', 'rotina', 'sol', 'zen', 'dopamina', 'engenheiro', 'boleto', 'academia', 'estoico', 'erudito', 'oraculo', 'chad', 'imperador', 'cripto', 'arquiteto', 'monge', 'singularidade'];
const ART = ['./img/icon-192.png', './img/icon-512.png', ...ART_IDS.flatMap((id) => ['./img/cards/' + id + '.webp', './img/' + id + '.webp'])];

const THIRD_HOSTS = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const FONTS_CSS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@600;700;800&display=swap';
const TAILWIND = 'https://cdn.tailwindcss.com';

async function precacheThirdParty() {
  const cache = await caches.open(THIRD_CACHE);
  try { await cache.put(new Request(TAILWIND, { mode: 'no-cors' }), await fetch(new Request(TAILWIND, { mode: 'no-cors' }))); } catch (e) { /* offline na instalação */ }
  try {
    const cssReq = new Request(FONTS_CSS, { mode: 'cors' }), cssRes = await fetch(cssReq);
    const text = await cssRes.clone().text();
    await cache.put(cssReq, cssRes);
    const files = [...new Set([...text.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map((m) => m[1]))];
    await Promise.all(files.map((u) => fetch(new Request(u, { mode: 'cors' })).then((r) => r.ok && cache.put(u, r)).catch(() => {})));
  } catch (e) { /* idem */ }
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(Promise.all([
    caches.open(CACHE_NAME).then((c) => Promise.all(CORE.concat(ART).map((u) => fetch(new Request(u, { cache: 'reload' })).then((r) => r.ok && c.put(u, r)).catch(() => {})))),
    precacheThirdParty()
  ]));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== THIRD_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function staleWhileRevalidate(req, evt) {
  const cache = await caches.open(THIRD_CACHE);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => null);
  if (hit) { evt.waitUntil(net); return hit; }
  return (await net) || Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (THIRD_HOSTS.includes(url.hostname)) { e.respondWith(staleWhileRevalidate(req, e)); return; }
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
