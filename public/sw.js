self.addEventListener('push', (e) => {
  const d = e.data?.json().data || {}
  e.waitUntil(self.registration.showNotification(d.titulo || 'MEmi Notes', { body: d.corpo, tag: d.tag, icon: '/icon-192.png' }))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(clients.matchAll({ type: 'window' }).then((j) => (j[0] ? j[0].focus() : clients.openWindow('/'))))
})
