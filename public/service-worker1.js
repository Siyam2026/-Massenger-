const CACHE_NAME = 'hacker-messenger-v1';
const ASSETS = [
  '/',
  '/home1.html',
  '/login2.html',
  '/register2.html',
  '/chat1.html',
  '/css/style1.css',
  '/js/app1.js',
  '/js/login1.js',
  '/js/register1.js',
  '/js/chat1.js',
  'https://cdnjs.cloudflare.com/ajax/libs/simple-peer/9.11.1/simplepeer.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
