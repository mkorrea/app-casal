import { useEffect, useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'
import { avisarPush } from './push'

const DIA = 864e5

export default function Mural({ nome, uid, meu }) {
  const mural = useLista('casal/dados/mural')
  const [texto, setTexto] = useState('')
  const [agora, setAgora] = useState(() => new Date().getTime())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date().getTime()), 60000)
    return () => clearInterval(t)
  }, [])
  const idade = (m) => agora - (m.criado?.toMillis() ?? agora)
useEffect(() => {
  mural.itens
    .filter((m) => m.criado && agora - m.criado.toMillis() >= DIA)
    .forEach((m) => mural.del(m.id))
}, [mural, agora])
  const lista = mural.itens.filter((m) => idade(m) < DIA && (m.de !== uid) === meu)
useEffect(() => {
  if (meu) {
    lista
      .filter((m) => !m.lido)
      .forEach((m) => mural.set(m.id, { lido: true }))
  }
}, [meu, lista, mural])
  const postar = async (e) => {
    e.preventDefault()
    const t = texto.trim()
    if (!t) return
    setTexto('')
    const ref = await mural.add({ texto: t, nome, de: auth.currentUser.uid })
    avisarPush({ id: ref.id })
  }
  return (
    <div className="space-y-2">
      {lista.map((m) => (
        <div key={m.id} className="cartao flex items-start gap-3">
          <p className="min-w-0 flex-1 wrap-break-word">{m.texto}<small className="block opacity-50">{m.nome} · {idade(m) < 36e5 ? `há ${Math.max(1, Math.floor(idade(m) / 60000))} min` : `há ${Math.floor(idade(m) / 36e5)} h`}{!meu && m.lido && ' · visto'}</small></p>
          <button aria-label="Apagar bilhete" onClick={() => mural.del(m.id)} className="opacity-40 hover:opacity-100">×</button>
        </div>
      ))}
      {!lista.length && <p className="text-sm opacity-50">{meu ? 'Nenhum bilhete nas últimas 24 h.' : 'Você ainda não deixou bilhete hoje.'}</p>}
      {!meu && <form onSubmit={postar} className="flex gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={240} placeholder="Deixe um bilhete (some em 24 h)" aria-label="Bilhete" className="campo rounded-full!" />
        <button className="botao shrink-0">Colar</button>
      </form>}
    </div>
  )
}
