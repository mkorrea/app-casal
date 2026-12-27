import { useEffect, useRef, useState } from 'react'
import { reduzir } from './utils/reduzir'
import { useLista } from './data'
import { auth } from './firebase'
import { avisarPush } from './push'
import { Folha } from './Fitness'
import './presenca'

const Foto = ({ p, classe }) => p?.foto
  ? <img src={p.foto} alt="" referrerPolicy="no-referrer" className={`rounded-full object-cover ${classe}`} />
  : <span className={`grid place-items-center rounded-full bg-neutral-400 font-semibold text-white ${classe}`}>{p?.nome?.[0] || '?'}</span>

const DIA = 864e5
const quando = (m) => m.criado?.toMillis() ?? new Date().getTime()
const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
const dia = (t) => {
  const d = new Date(t).toDateString()
  if (d === new Date().toDateString()) return 'Hoje'
  if (d === new Date(new Date().getTime() - 864e5).toDateString()) return 'Ontem'
  return new Date(t).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })
}

export default function MeuPerfil({ salvar, abrirEdicao, fechouEdicao }) {
  const eu = auth.currentUser.uid
  const perfis = useLista('casal/dados/perfis')
  const mural = useLista('casal/dados/mural')
  const [folha, setFolha] = useState(null)
  const [edit, setEdit] = useState({}) // só o que foi alterado no formulário
  const [texto, setTexto] = useState('')
  const [aberta, setAberta] = useState(null)
  const rolagem = useRef(null)
  const [agora, setAgora] = useState(() => new Date().getTime())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date().getTime()), 20000)
    return () => clearInterval(t)
  }, [])
  const valida = (m) => m.de && agora - quando(m) < DIA
  const meu = perfis.itens.find((p) => p.id === eu)
  const par = perfis.itens.find((p) => p.id !== eu)
  const nomePar = par?.nome || 'Meu amor'
  const msgs = mural.itens.filter(valida).sort((a, b) => quando(a) - quando(b))
  const ultimaMinha = msgs.findLast((m) => m.de === eu)?.id
  const dados = { nome: meu?.nome || '', frase: meu?.frase || '', aniversario: meu?.aniversario || '', ...edit }
  const aberto = abrirEdicao ? 'eu' : folha

  // o sinal é renovado a cada 45 s; sem ele, a pessoa está offline
  const online = !!par?.online && agora - par.visto < 100000
  const visto = par?.visto ? `visto por último ${dia(par.visto).toLowerCase()} às ${hora(par.visto)}` : 'offline'
  // marca como lida só com a conversa visível
  useEffect(() => {
    const ler = () => {
      if (!document.hidden) mural.itens.filter((m) => valida(m) && m.de !== eu && !m.lido).forEach((m) => mural.set(m.id, { lido: true }))
    }
    ler()
    document.addEventListener('visibilitychange', ler)
    return () => document.removeEventListener('visibilitychange', ler)
  }, [mural.itens])
  useEffect(() => {
    rolagem.current.scrollTop = rolagem.current.scrollHeight
  }, [msgs.length])

  const enviar = async (e) => {
    e?.preventDefault()
    const t = texto.trim()
    if (!t) return
    setTexto('')
    const ref = await mural.add({ texto: t, de: eu, nome: meu?.nome || '', lido: false })
    avisarPush({ id: ref.id })
  }
  // no computador Enter envia; no celular quebra a linha
  const teclar = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !window.matchMedia('(pointer: coarse)').matches) enviar(e)
  }
  const fechar = () => {
    setFolha(null)
    setEdit({})
    fechouEdicao?.()
  }
  const editar = () => {
    setEdit({})
    setFolha('eu')
  }
  const guardar = async (e) => {
    e.preventDefault()
    await salvar({ nome: dados.nome.trim(), ...(dados.novaFoto && { foto: dados.novaFoto }) })
    perfis.salvar(eu, { frase: dados.frase, aniversario: dados.aniversario })
    fechar()
  }
  const trocarFoto = async (e) => {
    const arquivo = e.target.files[0]
    if (!arquivo) return
    const novaFoto = await reduzir(arquivo, 200)
    setEdit((x) => ({ ...x, novaFoto }))
  }

  return (
    <div className="-mb-4 flex min-h-0 flex-1 flex-col md:-mb-5">
      <header className="flex shrink-0 items-center gap-3 rounded-2xl bg-black/5 px-3 py-2 dark:bg-white/10">
        <button onClick={() => setFolha('contato')} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <Foto p={par} classe="size-11 shrink-0 text-lg" />
          <span className="min-w-0">
            <b className="block truncate leading-tight">{nomePar}</b>
            <small className={`block truncate ${online ? 'text-green-600 dark:text-green-400' : 'opacity-50'}`}>{online ? 'online' : visto}</small>
          </span>
        </button>
        <button onClick={editar} className="shrink-0 px-1 text-sm text-blue-500">Editar perfil</button>
      </header>

      <div ref={rolagem} className="min-h-0 flex-1 overflow-y-auto px-1 py-3">
        {mural.erro && <p role="alert" className="text-center text-red-500">Erro: {mural.erro}</p>}
        {!msgs.length && <p className="py-10 text-center text-sm opacity-50">Mande uma mensagem para {nomePar}. Ela some 24 h depois de enviada.</p>}
        {msgs.map((m, i) => {
          const minha = m.de === eu
          const t = quando(m)
          const ant = msgs[i - 1]
          const prox = msgs[i + 1]
          const separa = !ant || t - quando(ant) > 36e5 || dia(t) !== dia(quando(ant))
          const fecha = !prox || prox.de !== m.de || quando(prox) - t > 36e5
          return (
            <div key={m.id} className={fecha ? 'mb-2' : 'mb-0.5'}>
              {separa && <p className="py-2 text-center text-[11px] opacity-50"><b>{dia(t)}</b> {hora(t)}</p>}
              <div className={`flex flex-col ${minha ? 'items-end' : 'items-start'}`}>
                <button onClick={() => setAberta(aberta === m.id ? null : m.id)} className={`max-w-[75%] rounded-[1.25rem] px-3.5 py-2 text-left wrap-break-word whitespace-pre-wrap select-text ${minha ? 'bg-[#0a84ff] text-white' : 'bg-[#e9e9eb] text-neutral-900 dark:bg-neutral-700 dark:text-white'} ${fecha ? (minha ? 'rounded-br-md' : 'rounded-bl-md') : ''}`}>{m.texto}</button>
                {aberta === m.id && (
                  <small className="flex gap-3 px-2 py-0.5">
                    <span className="opacity-50">{hora(t)}</span>
                    <button onClick={() => mural.del(m.id)} className="text-red-500">Apagar para os dois</button>
                  </small>
                )}
                {m.id === ultimaMinha && <small className="px-2 pt-0.5 text-[11px] opacity-50">{!m.criado ? 'Enviando…' : m.lido ? 'Lida' : 'Entregue'}</small>}
              </div>
            </div>
          )
        })}
      </div>

      <form onSubmit={enviar} className="flex shrink-0 items-end gap-2 pt-2">
        <div className="flex min-w-0 flex-1 items-end rounded-3xl border border-current/20 bg-white/60 py-1 pr-1 pl-4 dark:bg-white/10">
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={teclar} rows={1} maxLength={1000} placeholder="Mensagem" aria-label="Mensagem" className="field-sizing-content max-h-32 min-w-0 flex-1 resize-none bg-transparent py-1 text-base outline-none" />
          <button aria-label="Enviar" disabled={!texto.trim()} className="grid size-8 shrink-0 place-items-center rounded-full bg-[#0a84ff] text-lg font-bold text-white transition disabled:scale-75 disabled:opacity-0">↑</button>
        </div>
      </form>

      {aberto && (
        <Folha fechar={fechar}>
          {aberto === 'contato' ? (
            <div className="clear-both flex flex-col items-center gap-2 pt-3 text-center">
              <Foto p={par} classe="size-28 text-4xl shadow-xl" />
              <h2 className="text-2xl font-semibold">{nomePar}</h2>
              {par?.frase && <p className="opacity-60">{par.frase}</p>}
              {par?.aniversario && <small className="opacity-50">Aniversário: {par.aniversario.split('-').reverse().slice(0, 2).join('/')}</small>}
            </div>
          ) : (
            <form onSubmit={guardar} className="clear-both space-y-2 pt-3 text-center">
              <Foto p={{ ...meu, foto: dados.novaFoto || meu?.foto }} classe="mx-auto size-24 text-3xl" />
              <label className="block text-blue-500">Trocar foto<input type="file" accept="image/*" className="hidden" onChange={trocarFoto} /></label>
              <input required value={dados.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} aria-label="Nome" placeholder="Nome" className="campo" />
              <input value={dados.frase} onChange={(e) => setEdit({ ...edit, frase: e.target.value })} maxLength={80} placeholder="Uma frase sobre você" className="campo" />
              <input type="date" value={dados.aniversario} onChange={(e) => setEdit({ ...edit, aniversario: e.target.value })} aria-label="Aniversário" className="campo" />
              <button className="botao w-full">Salvar</button>
            </form>
          )}
        </Folha>
      )}
    </div>
  )
}