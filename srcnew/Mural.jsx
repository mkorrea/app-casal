import { useEffect, useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'
import { avisarPush } from './push'

const DIA = 864e5

export default function Mural({ nome, dono }) {
  const mural = useLista('casal/dados/mural')
  const [texto, setTexto] = useState('')
  const [agora, setAgora] = useState(() => new Date().getTime())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date().getTime()), 60000)
    return () => clearInterval(t)
  }, [])
  const idade = (m) => agora - (m.criado?.toMillis() ?? agora)
  useEffect(() => {
    mural.itens.filter((m) => m.criado && agora - m.criado.toMillis() >= DIA).forEach((m) => mural.del(m.id))
  }, [mural.itens, agora])
  const postar = async (e) => {
    e.preventDefault()
    const t = texto.trim()
    if (!t) return
    setTexto('')
    const ref = await mural.add({ texto: t, nome, de: auth.currentUser.uid, para: dono })
    avisarPush({ id: ref.id })
  }
  const meu = dono === auth.currentUser.uid
  const lista = mural.itens.filter((m) => idade(m) < DIA && (m.para ? m.para === dono : m.de !== dono))
  return (
    <div className="space-y-2">
      {!lista.length && <p className="py-4 text-center opacity-50">Nenhum bilhete por aqui.</p>}
      {lista.map((m) => (
        <div key={m.id} className="cartao flex items-start gap-3">
          <p className="min-w-0 flex-1 break-words">{m.texto}<small className="block opacity-50">{m.nome} · {idade(m) < 36e5 ? `há ${Math.max(1, Math.floor(idade(m) / 60000))} min` : `há ${Math.floor(idade(m) / 36e5)} h`}</small></p>
          <button aria-label="Apagar bilhete" onClick={() => mural.del(m.id)} className="opacity-40 hover:opacity-100">×</button>
        </div>
      ))}
      {!meu && <form onSubmit={postar} className="flex gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={240} placeholder="Deixe um bilhete (some em 24 h)" aria-label="Bilhete" className="campo !rounded-full" />
        <button className="botao shrink-0">Colar</button>
      </form>}
    </div>
  )
}
