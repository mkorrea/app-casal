import { onAuthStateChanged } from 'firebase/auth'
import { collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore'
import { auth, db, EMAILS } from './firebase'

// roda para o app todo: diz se você está online e apaga mensagens com mais de 24 h
const liberado = () => auth.currentUser && EMAILS.includes(auth.currentUser.email.toLowerCase())

const marcar = (online = !document.hidden) => {
  if (!liberado()) return
  setDoc(doc(db, 'casal', 'dados', 'perfis', auth.currentUser.uid), { online, visto: new Date().getTime() }, { merge: true }).catch(console.error)
}

const limpar = async () => {
  if (!liberado()) return
  const vencidas = query(collection(db, 'casal', 'dados', 'mural'), where('criado', '<', new Date(new Date().getTime() - 864e5)))
  const { docs } = await getDocs(vencidas)
  await Promise.all(docs.map((d) => deleteDoc(d.ref)))
}

const pulsar = () => {
  marcar()
  if (!document.hidden) limpar().catch(console.error)
}

onAuthStateChanged(auth, pulsar)
document.addEventListener('visibilitychange', pulsar)
window.addEventListener('pagehide', () => marcar(false))
setInterval(() => !document.hidden && pulsar(), 45000)
