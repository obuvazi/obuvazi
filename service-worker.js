const CACHE_PREFIX = 'obuvazi-';
const CACHE_VERSION = 'v60';
const STATIC_CACHE = `${CACHE_PREFIX}static-${CACHE_VERSION}`;
const PAGE_CACHE = `${CACHE_PREFIX}pages-${CACHE_VERSION}`;
const IMAGE_CACHE = `${CACHE_PREFIX}images-${CACHE_VERSION}`;

const APP_SHELL = [
  './', './index.html', './product.html', './favicon.ico',
  './policy.html', './login.html', './signup.html',
  './forgot-password.html', './cart.html', './wishlist.html', './profile.html',
  './checkout.html', './offline.html', './manifest.json',
  './admin-login.html', './admin-index.html', './admin-products.html',
  './admin-add-product.html', './admin-edit-product.html', './admin-categories.html',
  './admin-profile.html',
  './js/pwa.js', './js/theme.js', './js/product-availability.js', './js/product-pricing.js',
  './js/offline-store.js',
  './js/product-audience.js', './js/cart-count.js', './js/delivery-pricing.js',
  './js/wishlist-count.js', './js/whatsapp-order.js', './js/cart-toggle.js',
  './js/site-contact.js', './js/site-contact-settings.js', './js/site-footer.js',
  './js/whatsapp-float.js', './js/navigation.js',
  './assets/css/app.css', './assets/js/firebase-client.js',
  './assets/vendor/bootstrap-icons/font/bootstrap-icons.min.css',
  './assets/vendor/bootstrap-icons/font/fonts/bootstrap-icons.woff2',
  './assets/vendor/sweetalert2/sweetalert2.all.min.js',
  './assets/vendor/sweetalert2/sweetalert2.min.css',
  './assets/vendor/swiper/swiper-bundle.min.js',
  './assets/vendor/swiper/swiper-bundle.min.css',
  './assets/vendor/aos/aos.js', './assets/vendor/aos/aos.css',
  './images/obuvazi-logo.jpg', './images/obuvazi-symbol.png', './images/obuvazi-192.png',
  './images/obuvazi-512.png', './images/obuvazi-maskable.png',
  './images/splash/obuvazi-750x1334.png', './images/splash/obuvazi-1170x2532.png',
  './images/splash/obuvazi-1179x2556.png', './images/splash/obuvazi-1242x2688.png',
  './images/splash/obuvazi-1284x2778.png', './images/splash/obuvazi-1290x2796.png',
  './images/homepage/fashion-hero-outfits-jewelry.jpg',
  './images/homepage/fashion-hero-new-arrivals.jpg',
  './images/homepage/fashion-hero-statement-style.jpg'
];

const PRIVATE_PATHS = [
  '/cart.html', '/checkout.html', '/profile.html',
  '/wishlist.html', '/admin-'
];

const isPrivatePath = pathname => PRIVATE_PATHS.some(path => pathname.endsWith(path) || pathname.includes(path));
const isFirebaseRequest = url => /firebase|googleapis\.com|gstatic\.com/i.test(url.hostname);
const isPaymentRequest = url => /pesapal|payment|checkout/i.test(url.hostname + url.pathname);
const canCacheImage = request => {
  if (!request.referrer || request.referrer.startsWith('about:')) return false;
  const referrer = new URL(request.referrer);
  return referrer.origin === self.location.origin;
};

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(APP_SHELL))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => (key.startsWith(CACHE_PREFIX) || key.startsWith('kanye-series-')) && ![STATIC_CACHE, PAGE_CACHE, IMAGE_CACHE].includes(key)).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

async function networkFirstPage(request) {
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const fallbackUrl = new URL(request.url);
    fallbackUrl.search = '';
    const cachedPage = await caches.match(request) || await caches.match(fallbackUrl.href);
    if (cachedPage) return cachedPage;
    return await caches.match(new URL('./offline.html', self.location.href).href) || Response.error();
  }

  if (response.ok) {
    try {
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(request, response.clone());
      const keys = await cache.keys();
      if (keys.length > 50) await cache.delete(keys[0]);
    } catch (error) {
      console.warn('[Service Worker] Unable to cache public page:', error);
    }
  }
  return response;
}

async function cacheFirstImage(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    return Response.error();
  }

  if ((response.ok || response.type === 'opaque') && canCacheImage(request)) {
    try {
      const cache = await caches.open(IMAGE_CACHE);
      const keys = await cache.keys();
      if (keys.length >= 150) await cache.delete(keys[0]);
      await cache.put(request, response.clone());
    } catch (error) {
      console.warn('[Service Worker] Unable to cache public image:', error);
    }
  }
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (isFirebaseRequest(url) || isPaymentRequest(url)) return;
  if (request.destination === 'image' || /\.(?:png|jpe?g|gif|webp|avif|ico)$/i.test(url.pathname)) {
    event.respondWith(cacheFirstImage(request));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
    return;
  }
  if (/\.(?:css|js|woff2?|ttf|eot|svg)$/i.test(url.pathname)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (!response.ok) return response;
      return caches.open(STATIC_CACHE).then(cache => { cache.put(request, response.clone()); return response; });
    })));
  }
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
