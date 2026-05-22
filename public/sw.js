self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SCHEDULE_NOTIFICATION") {
    const { time, title, body } = event.data;
    const [h, m] = time.split(":").map(Number);

    const now = new Date();
    const target = new Date();
    target.setHours(h, m, 0, 0);

    if (target <= now) {
      target.setDate(target.getDate() + 1);
    }

    const delay = target - now;

    setTimeout(() => {
      self.registration.showNotification(title, {
        body,
        icon: "/icon.png",
        tag: "morning-briefing",
        requireInteraction: true,
      });
    }, delay);
  }
});
