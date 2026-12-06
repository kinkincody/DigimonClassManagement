self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== 'announcement-notify') return;
  const title = String(data.title || 'DigimonClass');
  const body = String(data.body || '');
  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    tag: String(data.tag || 'announcement'),
    renotify: true,
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: './index.html' }
  }));
});

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (err) { data = {}; }
  const title = String(data.title || 'DigimonClass 新公告');
  const body = String(data.body || '有新的班級公告，請打開 App 查看。');
  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    tag: String(data.tag || 'announcement'),
    renotify: true,
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: data.url || './index.html' }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './index.html';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (let i = 0; i < list.length; i++) {
      if (list[i].focus) return list[i].focus();
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  }));
});
