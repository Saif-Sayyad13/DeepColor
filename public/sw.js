// Service Worker for DeepColor - Offline-first caching with India-first features
const CACHE_NAME = 'deepcolor-v3';
const MODEL_CACHE_NAME = 'deepcolor-model-v1';
const WARDROBE_CACHE_NAME = 'deepcolor-wardrobe-v1';
const SAMPLE_CACHE_NAME = 'deepcolor-samples-v1';

const STATIC_ASSETS = [
  '/',
  '/site.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
];

const MODEL_ASSETS = [
  '/models/skin_tone_model_int8.onnx',
];

// India-specific sample images
const SAMPLE_ASSETS = [
  '/samples/ivory.jpg',
  '/samples/sand.jpg',
  '/samples/honey.jpg',
  '/samples/caramel.jpg',
  '/samples/espresso.jpg',
];

// Wardrobe sample images
const WARDROBE_SAMPLE_ASSETS = [
  '/wardrobe-samples/shirt-navy.jpg',
  '/wardrobe-samples/shirt-white.jpg',
  '/wardrobe-samples/shirt-olive.jpg',
  '/wardrobe-samples/shirt-burgundy.jpg',
  '/wardrobe-samples/shirt-mustard.jpg',
  '/wardrobe-samples/shirt-lightblue.jpg',
  '/wardrobe-samples/pant-khaki.jpg',
  '/wardrobe-samples/pant-charcoal.jpg',
  '/wardrobe-samples/pant-navy.jpg',
  '/wardrobe-samples/pant-olive.jpg',
  '/wardrobe-samples/pant-beige.jpg',
  '/wardrobe-samples/pant-black.jpg',
  '/wardrobe-samples/footwear-brown-leather.jpg',
  '/wardrobe-samples/footwear-white-sneakers.jpg',
  '/wardrobe-samples/layer-navy-blazer.jpg',
  '/wardrobe-samples/layer-camel-coat.jpg',
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)),
      caches.open(MODEL_CACHE_NAME).then((cache) => cache.addAll(MODEL_ASSETS)),
      caches.open(SAMPLE_CACHE_NAME).then((cache) => cache.addAll(SAMPLE_ASSETS)),
      caches.open(WARDROBE_CACHE_NAME).then((cache) => cache.addAll(WARDROBE_SAMPLE_ASSETS)),
    ])
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      const validCaches = [CACHE_NAME, MODEL_CACHE_NAME, WARDROBE_CACHE_NAME, SAMPLE_CACHE_NAME];
      return Promise.all(
        cacheNames
          .filter((name) => !validCaches.includes(name))
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip chrome-extension and other non-http(s) requests
  if (!url.protocol.startsWith('http')) return;

  // Skip cross-origin requests
  if (url.origin !== location.origin) return;

  // Handle model files with separate cache
  if (url.pathname.startsWith('/models/')) {
    event.respondWith(handleModelRequest(request));
    return;
  }

  // Handle sample images
  if (url.pathname.startsWith('/samples/')) {
    event.respondWith(handleSampleRequest(request));
    return;
  }

  // Handle wardrobe sample images
  if (url.pathname.startsWith('/wardrobe-samples/')) {
    event.respondWith(handleWardrobeSampleRequest(request));
    return;
  }

  // Handle static assets
  event.respondWith(handleStaticRequest(request));
});

async function handleModelRequest(request) {
  const cache = await caches.open(MODEL_CACHE_NAME);
  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (_error) {
    console.error('Model fetch failed:', _error);
    return new Response('Model not available offline', { status: 503 });
  }
}

async function handleSampleRequest(request) {
  const cache = await caches.open(SAMPLE_CACHE_NAME);
  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (_error) {
    console.error('Sample fetch failed:', _error);
    // Return placeholder SVG if offline
    return new Response(
      `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="300" fill="#F5F5F5"/>
        <text x="200" y="150" text-anchor="middle" font-family="system-ui" font-size="16" fill="#999">Sample image unavailable offline</text>
      </svg>`,
      { headers: { 'Content-Type': 'image/svg+xml' } }
    );
  }
}

async function handleWardrobeSampleRequest(request) {
  const cache = await caches.open(WARDROBE_CACHE_NAME);
  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (_error) {
    console.error('Wardrobe sample fetch failed:', _error);
    return new Response(
      `<svg width="300" height="400" xmlns="http://www.w3.org/2000/svg">
        <rect width="300" height="400" fill="#F5F5F5"/>
        <text x="150" y="200" text-anchor="middle" font-family="system-ui" font-size="14" fill="#999">Wardrobe item unavailable offline</text>
      </svg>`,
      { headers: { 'Content-Type': 'image/svg+xml' } }
    );
  }
}

async function handleStaticRequest(request) {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(request);

  // Try network first for HTML, then cache
  if (request.headers.get('accept')?.includes('text/html')) {
    try {
      const networkResponse = await fetch(request);
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    } catch (error) {
      console.error('Static HTML fetch failed:', error);
      if (cachedResponse) return cachedResponse;
      return new Response('Offline - DeepColor works offline!', { status: 503 });
    }
  }

  // For other assets, cache first (stale-while-revalidate)
  if (cachedResponse) {
    fetch(request).then((networkResponse) => {
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
    }).catch(() => {});
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.error('Static asset fetch failed:', error);
    return new Response('Offline', { status: 503 });
  }
}

// Listen for messages from clients
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }

  if (event.data === 'cacheModel') {
    event.waitUntil(
      caches.open(MODEL_CACHE_NAME).then((cache) => {
        return cache.addAll(MODEL_ASSETS);
      })
    );
  }

  if (event.data === 'cacheAll') {
    event.waitUntil(
      Promise.all([
        caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)),
        caches.open(MODEL_CACHE_NAME).then((cache) => cache.addAll(MODEL_ASSETS)),
        caches.open(SAMPLE_CACHE_NAME).then((cache) => cache.addAll(SAMPLE_ASSETS)),
        caches.open(WARDROBE_CACHE_NAME).then((cache) => cache.addAll(WARDROBE_SAMPLE_ASSETS)),
      ])
    );
  }

  if (event.data === 'clearCache') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(cacheNames.map((name) => caches.delete(name)));
      })
    );
  }
});

// Background sync for future enhancements (e.g., analytics upload when online)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-analytics') {
    event.waitUntil(syncAnalytics());
  }
});

async function syncAnalytics() {
  // Placeholder for future analytics sync when online
  console.log('Background sync: analytics');
}

// Periodic background sync (requires periodic-sync permission)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'update-model') {
    event.waitUntil(updateModel());
  }
});

async function updateModel() {
  // Check for model updates periodically
  try {
    const cache = await caches.open(MODEL_CACHE_NAME);
    const response = await fetch('/models/skin_tone_model_int8.onnx');
    if (response.ok) {
      await cache.put('/models/skin_tone_model_int8.onnx', response);
      console.log('Model updated via periodic sync');
    }
  } catch (_error) {
    console.log('Model update check failed:', _error);
  }
}