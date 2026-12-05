/* Service worker: network-first for the app's own files, so every online open gets the newest version;
   the cached copy is only a fallback when offline. */
const CACHE = 'yw-shell-v88';  // deploy.sh بيحدّث الرقم مع كل نسخة (والـ activate بيمسح أي كاش قديم)
const SHELL = ['./', 'index.html', 'style.css', 'cat.js', 'icons.js', 'guard.js', 'ux.js', 'music.js', 'scenario_core.js', 'scenario.js', 'trial.js', 'voicepick.js', 'backup.js', 'config.js', 'placement_core.js', 'placement.js', 'ladder_core.js', 'ladder.js', 'story_core.js', 'story.js', 'session_core.js', 'session.js', 'diary_core.js', 'diary.js', 'level_core.js', 'inputmode_core.js', 'inputmode.js', 'about.js', 'level.js', 'sara_core.js', 'sara.js', 'sara_guide.js', 'audio/tracks.json', 'audio/piano1.mp3', 'audio/piano2.mp3', 'audio/piano3.mp3', 'audio/piano4.mp3', 'audio/piano5.mp3', 'audio/piano6.mp3', 'audio/piano7.mp3', 'app-shim.js', 'lessons.js', 'lessons2.js', 'lessons3.js', 'lessons4.js', 'fsrs.js', 'lint.js', 'goal.js', 'words2.js', 'words3.js', 'dict.js', 'interview.js', 'writing.js', 'talk.js', 'chitchat.js', 'path.js', 'workfluency.js', 'reading.js', 'analytics.js', 'coach.js', 'home.js','track.js','why.js','loop.js','progress.js','res.js', 'pron.js', 'diag.js', 'lib/chart.umd.js', 'lib/confetti.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/version.json')) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
