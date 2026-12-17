// Keeps a copy of the app in the browser, so the web address also opens with no internet.
// Online: shows the newest version, and refreshes the copy. Offline, or after 4 seconds without an answer: shows the copy.
// It never sees the data folder. Workouts stay on the device.
const CACHE = 'callisthenics-tracker', PAGE = './';
const newest = () => fetch(PAGE, { cache: 'no-store' });
const good = r => r.ok && !r.redirected;
self.addEventListener('install', e => e.waitUntil((async () => {
  const r = await newest(); if (!good(r)) throw new Error('The app could not be downloaded');
  await (await caches.open(CACHE)).put(PAGE, r); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const online = newest().then(async r => { if (!good(r)) throw new Error('No good answer'); const c = r.clone(); try { await (await caches.open(CACHE)).put(PAGE, c); } catch { /* no room for the copy: still show the app */ } return r; });
  const copy = async () => (await caches.open(CACHE)).match(PAGE);
  e.waitUntil(online.catch(() => {}));
  e.respondWith((async () => {
    const late = new Promise(ok => setTimeout(ok, 4000));
    try { const r = await Promise.race([online, late]); if (r) return r; } catch { /* use the copy */ }
    return await copy() || online;
  })());
});
