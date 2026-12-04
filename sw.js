// DocFinder service worker: keeps the app working offline.
// The build fills in the cache version and the list of files, so every build gets a fresh cache.
const CACHE = "docfinder-202612041336";
const FILES = [
  "./",
  "css/base.css",
  "css/components.css",
  "css/layout.css",
  "css/markdown.css",
  "css/module.css",
  "css/pages.css",
  "css/responsive.css",
  "css/tokens.css",
  "index.html",
  "js/core/library.js",
  "js/core/navigation.js",
  "js/core/path.js",
  "js/core/pathsearch.js",
  "js/core/state.js",
  "js/data/catalog.js",
  "js/data/colors.js",
  "js/data/outlines.js",
  "js/data/strings.js",
  "js/lib/dom.js",
  "js/lib/markdown.js",
  "js/lib/search.js",
  "js/lib/storage.js",
  "js/lib/version.js",
  "js/lib/wikipedia.js",
  "js/main.js",
  "js/ui/components.js",
  "js/ui/render.js",
  "js/views/chrome.js",
  "js/views/home.js",
  "js/views/module.js",
  "js/views/not-found.js",
  "js/views/path.js",
  "js/views/settings.js",
  "js/views/setup.js",
  "js/views/sidebar.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon.svg",
  "manifest.webmanifest",
  "content/angular.json",
  "content/css.json",
  "content/express.json",
  "content/html.json",
  "content/java.json",
  "content/javascript.json",
  "content/mysql.json",
  "content/nodejs.json",
  "content/postgresql.json",
  "content/python.json",
  "content/react.json",
  "content/reactnative.json",
  "content/sql.json",
  "content/typeorm.json",
  "content/typescript.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network first, so updates show up at once; the cache answers only when offline.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.hostname.endsWith("wikipedia.org")) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      // Offline: the cached copy; a page that was never cached gets the app shell, anything else fails as a network error
      .catch(() =>
        caches
          .match(event.request)
          .then((hit) => hit || (event.request.mode === "navigate" ? caches.match("./") : Response.error())),
      ),
  );
});
