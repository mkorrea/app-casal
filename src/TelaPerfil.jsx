import { useState } from 'react'
import Mural from './Mural'
import { reduzir } from './utils/reduzir'

export default function TelaPerfil({ uid, eu, outro, salvar, novos }) {
  const [meu, setMeu] = useState(true)
  const [edit, setEdit] = useState(null)
  const p = meu ? eu : { nome: 'Meu amor', ...outro }
  const gravar = (e) => {
    e.preventDefault()
    salvar({ nome: edit.nome.trim() || eu.nome, sobre: edit.sobre.trim(), foto: edit.foto })
    setEdit(null)
  }
  const foto = async (e) => {
    const arquivo = e.target.files[0]
    if (!arquivo) return
    const nova = await reduzir(arquivo, 300)
    setEdit((x) => ({ ...x, foto: nova }))
  }
  return (
    <div className="space-y-4">
      <div className="flex rounded-xl bg-black/10 p-1 dark:bg-white/10">
        {[[true, `Meu perfil${novos ? ` (${novos})` : ''}`], [false, `Perfil de ${outro?.nome || 'meu amor'}`]].map(([v, t]) => (
          <button key={t} onClick={() => { setMeu(v); setEdit(null) }} className={`flex-1 rounded-lg py-1.5 text-sm font-medium ${meu === v ? 'bg-white shadow dark:bg-white/20' : 'opacity-70'}`}>{t}</button>
        ))}
      </div>
      <div className="cartao overflow-hidden p-0! text-center">
        <div className={`h-24 bg-gradient-to-r ${meu ? 'from-sky-400 to-violet-500' : 'from-pink-400 to-rose-500'}`} />
        <div className="-mt-12 space-y-2 px-4 pb-4">
          {(edit?.foto || p.foto) ? <img src={edit?.foto || p.foto} alt="" referrerPolicy="no-referrer" className="mx-auto size-24 rounded-full object-cover ring-4 ring-white dark:ring-neutral-800" /> : <div className="mx-auto size-24 rounded-full bg-neutral-300 ring-4 ring-white" />}
          {edit ? (
            <form onSubmit={gravar} className="space-y-2">
              <label className="block text-blue-500">Trocar foto<input type="file" accept="image/*" className="hidden" onChange={foto} /></label>
              <input value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} aria-label="Nome" className="campo" />
              <textarea value={edit.sobre} onChange={(e) => setEdit({ ...edit, sobre: e.target.value })} maxLength={160} placeholder="Sobre mim" className="campo" />
              <button className="botao w-full">Salvar perfil</button>
              <button type="button" onClick={() => setEdit(null)} className="text-blue-500">Cancelar</button>
            </form>
          ) : (
            <>
              <h2 className="text-2xl font-semibold">{p.nome}</h2>
              {p.sobre && <p className="opacity-70">{p.sobre}</p>}
              {meu && <button onClick={() => setEdit({ ...eu })} className="botao">Editar perfil</button>}
            </>
          )}
        </div>
      </div>
      <h3 className="font-semibold">{meu ? 'Bilhetes para mim' : `Deixe um bilhete para ${p.nome}`}</h3>
      <Mural key={String(meu)} nome={eu.nome} uid={uid} meu={meu} />
    </div>
  )
}
