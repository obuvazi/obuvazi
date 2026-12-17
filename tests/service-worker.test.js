import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const serviceWorkerSource = await readFile(
  new URL("../service-worker.js", import.meta.url),
  "utf8"
);

function createServiceWorker({
  fetch = async () => { throw new Error("offline"); },
  onCachePut = () => {}
} = {}) {
  const handlers = {};
  const offlineResponse = new Response("offline fallback");
  const caches = {
    match: async request => String(request).endsWith("/offline.html") ? offlineResponse : undefined,
    open: async () => ({
      put: async () => { onCachePut(); },
      keys: async () => [],
      delete: async () => true
    }),
    keys: async () => []
  };

  runInNewContext(serviceWorkerSource, {
    URL,
    Response,
    Promise,
    fetch,
    caches,
    self: {
      location: {
        origin: "https://obuvazi.test",
        href: "https://obuvazi.test/service-worker.js"
      },
      clients: { claim: async () => {} },
      addEventListener: (type, callback) => { handlers[type] = callback; },
      skipWaiting: () => {}
    }
  });

  return {
    fetch(request) {
      let response;
      handlers.fetch({ request, respondWith: result => { response = result; } });
      return response;
    }
  };
}

test("offline public navigation returns the cached offline page", async () => {
  const serviceWorker = createServiceWorker();
  const response = await serviceWorker.fetch({
    method: "GET",
    mode: "navigate",
    url: "https://obuvazi.test/new-public-page.html",
    destination: "document"
  });

  assert.equal(await response.text(), "offline fallback");
});

test("private pages have an offline app-shell fallback and Firebase Storage bypasses shared caching", async () => {
  const serviceWorker = createServiceWorker();

  const privateResponse = await serviceWorker.fetch({
    method: "GET",
    mode: "navigate",
    url: "https://obuvazi.test/profile.html",
    destination: "document"
  });
  assert.equal(await privateResponse.text(), "offline fallback");
  assert.equal(serviceWorker.fetch({
    method: "GET",
    mode: "no-cors",
    url: "https://firebasestorage.googleapis.com/v0/b/project/file.png",
    destination: "image"
  }), undefined);
});

test("public opaque images can be cached without breaking the online response", async () => {
  let cached = false;
  const imageResponse = {
    ok: false,
    type: "opaque",
    clone() { return this; }
  };
  const serviceWorker = createServiceWorker({
    fetch: async () => imageResponse,
    onCachePut: () => { cached = true; }
  });

  const response = await serviceWorker.fetch({
    method: "GET",
    mode: "no-cors",
    url: "https://res.cloudinary.com/obuvazi/image/upload/product.jpg",
    referrer: "https://obuvazi.test/index.html",
    destination: "image"
  });

  assert.equal(response, imageResponse);
  assert.equal(cached, true);
});

test("images without a public same-origin referrer are not cached", async () => {
  let cached = false;
  const imageResponse = {
    ok: false,
    type: "opaque",
    clone() { return this; }
  };
  const serviceWorker = createServiceWorker({
    fetch: async () => imageResponse,
    onCachePut: () => { cached = true; }
  });

  const response = await serviceWorker.fetch({
    method: "GET",
    mode: "no-cors",
    url: "https://res.cloudinary.com/obuvazi/image/upload/avatar.jpg",
    referrer: "",
    destination: "image"
  });

  assert.equal(response, imageResponse);
  assert.equal(cached, false);
});
