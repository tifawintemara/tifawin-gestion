// Service worker minimal : aucun cache. Tout passe par le réseau.
// Hors ligne, une navigation affiche « Pas de connexion ». Rien n'est conservé sur le téléphone.
const HORS_LIGNE = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#3D1A5B"><title>Pas de connexion</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#3D1A5B;color:#FBF6EC;font-family:Inter,Cairo,system-ui,sans-serif;text-align:center"><div><h1 style="font-size:1.5rem">Pas de connexion</h1><p>Vérifiez votre connexion internet, puis réessayez.</p><button onclick="location.reload()" style="padding:.7rem 1.4rem;border:0;border-radius:999px;background:#D69A5E;color:#2A1238;font-weight:700;font-size:1rem">Réessayer</button></div></body></html>'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((noms) => Promise.all(noms.map((n) => caches.delete(n)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  // Uniquement les pages de la gestion : jamais Supabase ni les autres requêtes.
  if (req.mode !== 'navigate') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/tifawin-gestion/')) return
  event.respondWith(
    fetch(req).catch(
      () => new Response(HORS_LIGNE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }),
    ),
  )
})
