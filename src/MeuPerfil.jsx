import { useCallback, useEffect, useRef, useState } from 'react'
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

const LIMITE = 950_000 // um documento do Firestore aceita até ~1 MiB

const lerDataURL = (arquivo) => new Promise((ok, erro) => {
  const r = new FileReader()
  r.onload = () => ok(r.result)
  r.onerror = erro
  r.readAsDataURL(arquivo)
})

async function prepararImagem(arquivo) {
  // GIF vai original, porque redimensionar no canvas perde a animação
  if (arquivo.type === 'image/gif') {
    const url = await lerDataURL(arquivo)
    if (url.length > LIMITE) throw new Error('GIF muito grande (máximo de uns 700 KB).')
    return url
  }
  const bmp = await createImageBitmap(arquivo)
  for (const [lado, q] of [[1280, 0.75], [1024, 0.65], [800, 0.55]]) {
    const escala = Math.min(1, lado / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * escala)
    c.height = Math.round(bmp.height * escala)
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(bmp, 0, 0, c.width, c.height)
    const url = c.toDataURL('image/jpeg', q)
    if (url.length <= LIMITE) return url
  }
  throw new Error('Não consegui reduzir essa foto.')
}

const PAPEIS = [
  'linear-gradient(160deg, #a1c4fd, #c2e9fb)',
  'linear-gradient(160deg, #fbc2eb, #a6c1ee)',
  'linear-gradient(160deg, #ffecd2, #fcb69f)',
  'linear-gradient(160deg, #1c1c3c, #4a2c6d, #b4508a)',
]

const Chave = ({ ligado, mudar, rotulo }) => (
  <button type="button" role="switch" aria-checked={ligado} aria-label={rotulo} onClick={() => mudar(!ligado)} className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${ligado ? 'bg-[#34c759]' : 'bg-neutral-300 dark:bg-neutral-600'}`}>
    <span className={`absolute top-0.5 left-0.5 size-[27px] rounded-full bg-white shadow-md transition-transform ${ligado ? 'translate-x-5' : ''}`} />
  </button>
)

// camada de fundo, usada na conversa e na prévia
const Fundo = ({ papel, blur }) => papel.img && (
  <div aria-hidden className={`pointer-events-none absolute inset-0 bg-cover bg-center transition ${blur ? 'scale-110 blur-md' : ''}`} style={{ backgroundImage: papel.img }} />
)

export default function MeuPerfil({ salvar, abrirEdicao, fechouEdicao }) {
  const eu = auth.currentUser.uid
  const perfis = useLista('casal/dados/perfis')
  const mural = useLista('casal/dados/mural')
  const [folha, setFolha] = useState(null)
  const [edit, setEdit] = useState({}) // só o que foi alterado no formulário
  const [texto, setTexto] = useState('')
  const [aberta, setAberta] = useState(null)
  const rolagem = useRef(null)
  // o papel de parede fica só neste aparelho, sem usar o Firebase
  const [papel, setPapel] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`papel:${eu}`)) || { img: '', blur: false }
    } catch {
      return { img: '', blur: false }
    }
  })
  const [agora, setAgora] = useState(() => new Date().getTime())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date().getTime()), 20000)
    return () => clearInterval(t)
  }, [])
  const valida = useCallback(
    (m) => m.de && agora - quando(m) < DIA,
    [agora]
  )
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
      if (!document.hidden) {
        mural.itens
          .filter((m) => valida(m) && m.de !== eu && !m.lido)
          .forEach((m) => mural.set(m.id, { lido: true }))
      }
    }

    ler()
    document.addEventListener('visibilitychange', ler)

    return () => document.removeEventListener('visibilitychange', ler)
  }, [mural.itens, mural, eu, valida])

  // apaga de verdade o que passou de 24 h, para liberar espaço
  useEffect(() => {
    mural.itens
      .filter((m) => m.de && m.criado && agora - quando(m) >= DIA)
      .forEach((m) => mural.del(m.id))
  }, [mural, mural.itens, agora])

  const enviar = async (e) => {
    e?.preventDefault()
    const t = texto.trim()
    if (!t) return
    setTexto('')
    const ref = await mural.add({ texto: t, de: eu, nome: meu?.nome || '', lido: false })
    avisarPush({ id: ref.id })
  }
  const enviarImagem = async (e) => {
    const arquivo = e.target.files[0]
    e.target.value = '' // permite escolher o mesmo arquivo de novo
    if (!arquivo) return
    try {
      const img = await prepararImagem(arquivo)
      const legenda = arquivo.type === 'image/gif' ? 'GIF' : '📷 Foto' // usada na notificação
      const ref = await mural.add({ texto: legenda, img, de: eu, nome: meu?.nome || '', lido: false })
      avisarPush({ id: ref.id })
    } catch (err) {
      alert(err.message || 'Não foi possível enviar a imagem.')
    }
  }
  const mudarPapel = (mudanca) => {
    const novo = { ...papel, ...mudanca }
    try {
      localStorage.setItem(`papel:${eu}`, JSON.stringify(novo))
      setPapel(novo)
    } catch {
      alert('Não há espaço neste aparelho para salvar essa imagem.')
    }
  }
  const escolherPapel = async (e) => {
    const arquivo = e.target.files[0]
    e.target.value = ''
    if (!arquivo) return
    try {
      mudarPapel({ img: `url("${await prepararImagem(arquivo)}")` })
    } catch (err) {
      alert(err.message || 'Não foi possível usar essa imagem.')
    }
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

      <div className="relative mt-2 min-h-0 flex-1 overflow-hidden rounded-2xl">
      <Fundo papel={papel} blur={papel.blur} />
      <div ref={rolagem} className="relative h-full overflow-y-auto px-2 py-3">
        {mural.erro && <p role="alert" className="text-center text-red-500">Erro: {mural.erro}</p>}
        {!msgs.length && <p className="my-10 text-center text-sm"><span className={`inline-block rounded-2xl px-3 py-1.5 ${papel.img ? 'bg-white/70 text-neutral-900 backdrop-blur-xl' : 'opacity-50'}`}>Mande uma mensagem para {nomePar}. Ela some 24 h depois de enviada.</span></p>}
        {msgs.map((m, i) => {
          const minha = m.de === eu
          const t = quando(m)
          const ant = msgs[i - 1]
          const prox = msgs[i + 1]
          const separa = !ant || t - quando(ant) > 36e5 || dia(t) !== dia(quando(ant))
          const fecha = !prox || prox.de !== m.de || quando(prox) - t > 36e5
          return (
            <div key={m.id} className={fecha ? 'mb-2' : 'mb-0.5'}>
              {separa && <p className="py-2 text-center text-[11px]"><span className={`rounded-full px-2.5 py-1 ${papel.img ? 'bg-white/70 text-neutral-900 backdrop-blur-xl' : 'opacity-50'}`}><b>{dia(t)}</b> {hora(t)}</span></p>}
              <div className={`flex flex-col ${minha ? 'items-end' : 'items-start'}`}>
                <button onClick={() => setAberta(aberta === m.id ? null : m.id)} className={`max-w-[75%] rounded-[1.25rem] text-left wrap-break-word whitespace-pre-wrap select-text ${m.img ? 'overflow-hidden' : `px-3.5 py-2 ${minha ? 'bg-[#0a84ff] text-white' : 'bg-[#e9e9eb] text-neutral-900 dark:bg-neutral-700 dark:text-white'}`} ${fecha ? (minha ? 'rounded-br-md' : 'rounded-bl-md') : ''}`}>
                  {m.img ? <img src={m.img} alt={m.texto} className="block max-h-72 max-w-full" /> : m.texto}
                </button>
                {aberta === m.id && (
                  <small className={`flex gap-3 px-2 py-0.5 ${papel.img ? 'mt-1 rounded-full bg-white/80 text-neutral-900 backdrop-blur-xl' : ''}`}>
                    <span className="opacity-50">{hora(t)}</span>
                    <button onClick={() => mural.del(m.id)} className="text-red-500">Apagar para os dois</button>
                  </small>
                )}
                {m.id === ultimaMinha && <small className={`px-2 pt-0.5 text-[11px] ${papel.img ? 'mt-1 rounded-full bg-white/70 pb-0.5 text-neutral-900 backdrop-blur-xl' : 'opacity-50'}`}>{!m.criado ? 'Enviando…' : m.lido ? 'Lida' : 'Entregue'}</small>}
              </div>
            </div>
          )
        })}
      </div>
      </div>

      <form onSubmit={enviar} className="flex shrink-0 items-end gap-2 pt-2">
        <label aria-label="Enviar foto ou GIF" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-black/5 text-xl text-blue-500 dark:bg-white/10">
          +
          <input type="file" accept="image/*" className="hidden" onChange={enviarImagem} />
        </label>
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
              <button onClick={() => setFolha('papel')} className="mt-3 flex w-full items-center justify-between rounded-xl bg-black/5 px-4 py-3 text-left dark:bg-white/10">
                Papel de parede <span className="text-xl leading-none opacity-30">›</span>
              </button>
            </div>
          ) : aberto === 'papel' ? (
            <div className="clear-both space-y-4 pt-3">
              <h2 className="text-center text-lg font-semibold">Papel de parede</h2>
              <div className="relative mx-auto h-56 w-36 overflow-hidden rounded-3xl border border-current/15 shadow-xl">
                <Fundo papel={papel} blur={papel.blur} />
                <span className="absolute top-16 left-3 h-7 w-20 rounded-2xl bg-[#e9e9eb]" />
                <span className="absolute top-26 right-3 h-7 w-16 rounded-2xl bg-[#0a84ff]" />
              </div>
              <div className="flex justify-center gap-3">
                <button type="button" aria-label="Sem papel de parede" onClick={() => mudarPapel({ img: '' })} className={`size-11 rounded-full border border-current/20 text-lg opacity-60 ${!papel.img ? 'ring-2 ring-[#0a84ff] ring-offset-2' : ''}`}>⊘</button>
                {PAPEIS.map((g, i) => (
                  <button key={g} type="button" aria-label={`Degradê ${i + 1}`} onClick={() => mudarPapel({ img: g })} style={{ backgroundImage: g }} className={`size-11 rounded-full ${papel.img === g ? 'ring-2 ring-[#0a84ff] ring-offset-2' : ''}`} />
                ))}
              </div>
              <div className="divide-y divide-current/10 rounded-xl bg-black/5 dark:bg-white/10">
                <label className="block cursor-pointer px-4 py-3 text-blue-500">Escolher foto<input type="file" accept="image/*" className="hidden" onChange={escolherPapel} /></label>
                <div className="flex items-center justify-between px-4 py-2">
                  <span>Desfocar fundo</span>
                  <Chave rotulo="Desfocar fundo" ligado={papel.blur} mudar={(blur) => mudarPapel({ blur })} />
                </div>
              </div>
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