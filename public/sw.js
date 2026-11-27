// Service Worker for DeepColor - Offline-first caching
const CACHE_NAME = 'deepcolor-v1';
const MODEL_CACHE_NAME = 'deepcolor-model-v1';

const STATIC_ASSETS = [
  '/',
  '/manifest.json',
];

const MODEL_ASSETS = [
  '/models/skin_tone_model_int8.onnx',
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== MODEL_CACHE_NAME)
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
  const cache = await caches.open(CACHE_NAME);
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
        <text x="200" y="150" text-anchor="middle" font-family="system-ui" font-size="16" fill="#999">Image unavailable offline</text>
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
      return new Response('Offline', { status: 503 });
    }
  }

  // For other assets, cache first
  if (cachedResponse) {
    // Stale-while-revalidate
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
});