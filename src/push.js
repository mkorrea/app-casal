import { getMessaging, getToken } from 'firebase/messaging'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'

export async function ativarPush() {
  const permissao = await Notification.requestPermission()
  if (permissao !== 'granted') return permissao
  await navigator.serviceWorker.register('/sw.js')
  const registro = await navigator.serviceWorker.ready
  const token = await getToken(getMessaging(), { vapidKey: import.meta.env.VITE_VAPID_KEY, serviceWorkerRegistration: registro })
  await setDoc(doc(db, 'casal', 'dados', 'tokens', token.slice(-40)), { token, uid: auth.currentUser.uid })
  return permissao
}

export async function avisarPush(corpo) {
  const id = await auth.currentUser.getIdToken()
  await fetch('/api/avisar', { method: 'POST', headers: { Authorization: `Bearer ${id}`, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }).catch(() => {})
}
