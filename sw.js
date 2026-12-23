const CACHE_NAME = "bus-frontend-v22";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon_bus.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.url.includes("firebasedatabase.app")) return;
  if (event.request.url.includes("gstatic.com")) return;
  if (event.request.url.includes("script.google.com")) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener("push", (event) => {
  let title = "他哈等公車";
  let body = "你有一則新通知";
  let target = "";
  if (event.data) {
    try {
      const data = event.data.json();
      target = data?.data?.target || data?.target || "";
      if (target === "admins") return; // 忽略後台專用通知
      title = data?.notification?.title || data?.data?.title || data?.title || title;
      body = data?.notification?.body || data?.data?.body || data?.body || body;
    } catch {
      body = event.data.text();
    }
  }
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "./icon_bus.png",
      badge: "./icon_bus.png"
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      if (list.length > 0) return list[0].focus();
      return clients.openWindow("./index.html");
    })
  );
});
