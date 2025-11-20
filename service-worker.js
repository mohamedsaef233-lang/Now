// js/service-worker.js
// Service Worker للتخزين المؤقت وتحسين الأداء

const CACHE_NAME = 'medbuild3d-v1.0.0';
const STATIC_CACHE = 'medbuild3d-static-v1';
const DYNAMIC_CACHE = 'medbuild3d-dynamic-v1';

// الملفات التي سيتم تخزينها مؤقتاً
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/login.html',
    '/theory.html',
    '/practice.html',
    '/tests.html',
    '/settings.html',
    '/css/style.css',
    '/css/responsive.css',
    '/css/animations.css',
    '/js/config.js',
    '/js/utils.js',
    '/js/auth.js',
    '/js/notifications.js',
    '/js/progress.js',
    '/js/payment.js',
    '/js/3d-engine.js',
    '/js/tests.js',
    '/js/main.js',
    '/js/init.js',
    '/data/questions.json',
    '/data/devices.json',
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.min.js'
];

// تثبيت Service Worker
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('Service Worker: Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('Service Worker: Installed successfully');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Service Worker: Installation failed', error);
            })
    );
});

// تفعيل Service Worker
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                        console.log('Service Worker: Deleting old cache', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
        .then(() => {
            console.log('Service Worker: Activated successfully');
            return self.clients.claim();
        })
    );
});

// اعتراض الطلبات
self.addEventListener('fetch', (event) => {