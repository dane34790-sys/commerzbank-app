const CACHE_NAME = 'commerzbank-v1';
const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './earth.js',
  './images/commerz-logo.jpg',
  './images/employee-bg.png',
  './images/auth-bg.png',
  './images/bot-icon.png',
  './images/icon-192.png',
  './images/icon-512.png'
];

// نصب سرویس ورکر و کش کردن فایل‌ها
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// فعال‌سازی و پاک کردن کش‌های قدیمی
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// استراتژی کش (اول کش، بعد شبکه)
self.addEventListener('fetch', event => {
  // برای درخواست‌های فایربیس از شبکه استفاده کن
  if (event.request.url.includes('firebaseio.com') || event.request.url.includes('googleapis.com')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response; // اگر در کش بود، از کش بده
        }
        return fetch(event.request); // اگر نبود، از اینترنت بگیر
      })
  );
});
