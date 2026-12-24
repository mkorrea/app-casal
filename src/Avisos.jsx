import { useEffect, useState } from 'react'
import { auth } from './firebase'
import { useLista } from './data'

async function sistema(titulo, corpo) {
  if (import.meta.env.VITE_VAPID_KEY) return // o push já avisa
  if (window.Notification?.permission !== 'granted') return
  const reg = await navigator.serviceWorker?.getRegistration()
  if (reg) reg.showNotification(titulo, { body: corpo, icon: '/icon-192.png', tag: titulo + corpo })
  else new Notification(titulo, { body: corpo })
}

export default function Avisos() {
  const agenda = useLista('casal/dados/agenda')
  const [avisos, setAvisos] = useState([])
  useEffect(() => { navigator.serviceWorker?.register('/sw.js') }, [])
  useEffect(() => {
    const conferir = () => agenda.itens.forEach((e) => {
      const hoje = new Date().toLocaleDateString('sv')
      const amanha = new Date(new Date().getTime() + 864e5).toLocaleDateString('sv')
      const falta = e.hora ? (new Date(`${e.data}T${e.hora}`) - new Date()) / 60000 : null
      let tipo = '', quando = ''
      if (falta !== null && falta <= 0 && falta > -10) [tipo, quando] = ['agora', 'É agora']
      else if (falta > 0 && falta <= 60) [tipo, quando] = ['antes', `Em ${Math.ceil(falta)} min`]
      else if (e.data === amanha) [tipo, quando] = ['amanha', 'Amanhã']
      else if (e.data === hoje && !e.hora) [tipo, quando] = ['hoje', 'Hoje']
      const chave = `aviso-${e.id}-${e.data}-${tipo}`
      if (!tipo || localStorage.getItem(chave)) return
      localStorage.setItem(chave, '1')
      setAvisos((a) => [...a, { id: chave, titulo: e.titulo, quando }])
      sistema(e.titulo, quando)
    })
    const inicio = setTimeout(conferir, 500)
    const t = setInterval(conferir, 30000)
    return () => { clearTimeout(inicio); clearInterval(t) }
  }, [agenda.itens])
  const mural = useLista('casal/dados/mural')
  useEffect(() => {
    mural.itens.forEach((m) => {
      const chave = `aviso-mural-${m.id}`
      if (m.de === auth.currentUser.uid || !m.criado || new Date().getTime() - m.criado.toMillis() > 864e5 || localStorage.getItem(chave)) return
      localStorage.setItem(chave, '1')
      setTimeout(() => setAvisos((a) => [...a, { id: chave, titulo: m.texto, quando: `Bilhete de ${m.nome}` }]))
      sistema(`Bilhete de ${m.nome}`, m.texto)
    })
  }, [mural.itens])
  return (
    <div aria-live="polite" className="fixed top-10 right-3 z-40 w-72 space-y-2">
      {avisos.map((a) => (
        <button key={a.id} onClick={() => setAvisos((l) => l.filter((x) => x.id !== a.id))} className="menu surgir block w-full rounded-2xl p-3 text-left text-sm">
          <small className="block opacity-60">{a.quando} · toque para fechar</small><b>{a.titulo}</b>
        </button>
      ))}
    </div>
  )
}
