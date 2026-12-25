import { reduzir } from './utils/reduzir'
import { useEffect, useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'
import { avisarPush } from './push'

const DIA = 864e5
const Foto = ({ p, classe }) => p?.foto
  ? <img src={p.foto} alt="" referrerPolicy="no-referrer" className={`rounded-full object-cover ${classe}`} />
  : <span className={`grid place-items-center rounded-full bg-black/10 font-semibold ${classe}`}>{p?.nome?.[0] || '?'}</span>

export default function MeuPerfil({ salvar }) {
  const eu = auth.currentUser.uid
  const perfis = useLista('casal/dados/perfis')
  const mural = useLista('casal/dados/mural')
  const [ver, setVer] = useState('eu')
  const [edit, setEdit] = useState(null)
  const [texto, setTexto] = useState('')
  const [agora, setAgora] = useState(() => new Date().getTime())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date().getTime()), 60000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    mural.itens.forEach((m) => {
      if (m.criado && agora - m.criado.toMillis() >= DIA) mural.del(m.id)
      else if (ver === 'eu' && m.de !== eu && !m.lido) mural.set(m.id, { lido: true })
    })
  }, [mural.itens, ver, agora])
  const meu = perfis.itens.find((p) => p.id === eu)
  const par = perfis.itens.find((p) => p.id !== eu)
  const pessoa = ver === 'eu' ? meu : par
  const bilhetes = mural.itens.filter((m) => (ver === 'eu' ? m.de !== eu : m.de === eu) && agora - (m.criado?.toMillis() ?? agora) < DIA).reverse()
  const enviar = async (e) => {
    e.preventDefault()
    const t = texto.trim()
    if (!t) return
    setTexto('')
    const ref = await mural.add({ texto: t, de: eu, nome: meu?.nome || '', lido: false })
    avisarPush({ id: ref.id })
  }
  const guardar = async (e) => {
    e.preventDefault()
    await salvar({ nome: edit.nome.trim(), ...(edit.novaFoto && { foto: edit.novaFoto }) })
    perfis.salvar(eu, { frase: edit.frase, aniversario: edit.aniversario })
    setEdit(null)
  }
  return (
    <div className="space-y-5">
      <div className="mx-auto flex w-fit gap-1 rounded-full bg-black/5 p-1 dark:bg-white/10">
        {[['eu', meu, 'Meu perfil'], ['par', par, par?.nome || 'Meu amor']].map(([id, p, t]) => (
          <button key={id} onClick={() => { setVer(id); setEdit(null) }} className={`flex items-center gap-2 rounded-full py-1 pr-4 pl-1 text-sm ${ver === id ? 'bg-white font-semibold shadow dark:bg-white/20' : 'opacity-60'}`}><Foto p={p} classe="size-7" />{t}</button>
        ))}
      </div>
      {ver === 'par' && !par ? <p className="cartao text-center">Aparece aqui depois que a outra pessoa abrir o app atualizado.</p> : (
        <>
          <div className="flex flex-col items-center text-center">
            <Foto p={pessoa} classe="size-28 text-4xl shadow-xl" />
            <h2 className="mt-3 text-2xl font-semibold">{pessoa?.nome}</h2>
            {pessoa?.frase && <p className="opacity-60">{pessoa.frase}</p>}
            {pessoa?.aniversario && <small className="opacity-50">Aniversário: {pessoa.aniversario.split('-').reverse().slice(0, 2).join('/')}</small>}
            {ver === 'eu' && <button onClick={() => setEdit(edit ? null : { nome: meu?.nome || '', frase: meu?.frase || '', aniversario: meu?.aniversario || '' })} className="mt-2 text-sm text-blue-500">{edit ? 'Cancelar' : 'Editar perfil'}</button>}
          </div>
          {edit && (
            <form onSubmit={guardar} className="cartao space-y-2">
              <input required value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} aria-label="Nome" placeholder="Nome" className="campo" />
              <input value={edit.frase} onChange={(e) => setEdit({ ...edit, frase: e.target.value })} maxLength={80} placeholder="Uma frase sobre você" className="campo" />
              <input type="date" value={edit.aniversario} onChange={(e) => setEdit({ ...edit, aniversario: e.target.value })} aria-label="Aniversário" className="campo" />
              <label className="block text-blue-500">{edit.novaFoto ? 'Foto escolhida' : 'Trocar foto'}<input type="file" accept="image/*" className="hidden" onChange={async (e) => e.target.files[0] && setEdit({ ...edit, novaFoto: await reduzir(e.target.files[0], 200) })} /></label>
              <button className="botao w-full">Salvar</button>
            </form>
          )}
          {ver === 'par' && (
            <form onSubmit={enviar} className="cartao space-y-2">
              <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={240} rows={3} placeholder={`Deixe um bilhete para ${par.nome}`} className="campo" />
              <button className="botao w-full">Deixar bilhete</button>
            </form>
          )}
          <h3 className="font-semibold">{ver === 'eu' ? 'Bilhetes para mim' : 'Bilhetes que deixei'}</h3>
          {!bilhetes.length && <p className="text-center opacity-50">Nenhum bilhete nas últimas 24 horas.</p>}
          {bilhetes.map((m) => (
            <div key={m.id} className="cartao flex gap-3">
              <p className="min-w-0 flex-1 wrap-break-word">{m.texto}<small className="block opacity-50">{m.criado?.toDate().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}{ver === 'par' && (m.lido ? ' · lido' : ' · não lido')}</small></p>
              <button aria-label="Apagar bilhete" onClick={() => mural.del(m.id)} className="opacity-40 hover:opacity-100">×</button>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
