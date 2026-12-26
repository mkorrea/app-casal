import { useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'
import { Folha } from './Fitness'

const PADRAO = [{ id: '', nome: 'Mercado' }, { id: 'mes', nome: 'Compra do mês' }, { id: 'padaria', nome: 'Padaria' }, { id: 'farmacia', nome: 'Farmácia' }]

// listas pessoais (id "eu-...") ficam em usuarios/{uid}, fora dos dados do casal
const minha = (id) => !!id?.startsWith('eu-')
const privado = (nome) => `usuarios/${auth.currentUser.uid}/${nome}`

export function useCompras() {
  const casal = useLista('casal/dados/compras')
  const meu = useLista(privado('compras'))
  const dono = (id) => (meu.itens.some((i) => i.id === id) ? meu : casal)
  return {
    itens: [...casal.itens, ...meu.itens],
    erro: casal.erro || meu.erro,
    add: (d) => (minha(d.lista) ? meu : casal).add(d),
    set: (id, d) => dono(id).set(id, d),
    del: (id) => dono(id).del(id),
  }
}

export function useGrupos() {
  const meus = useLista(privado('grupos'))
  const extras = useLista('casal/dados/grupos')
  const chave = (id) => id || 'padrao'
  const todos = [...PADRAO.map((p) => ({ ...p, ...extras.itens.find((e) => e.id === chave(p.id)), id: p.id })), ...extras.itens.filter((e) => e.id !== 'padrao' && !PADRAO.some((p) => p.id === e.id)), ...meus.itens.map((g) => ({ ...g, pessoal: true }))].filter((g) => !g.oculta)
  return {
    todos,
    renomear: (id, nome) => (minha(id) ? meus : extras).salvar(chave(id), { nome }),
    apagar: (id) => minha(id) ? meus.del(id) : (PADRAO.some((p) => p.id === id) ? extras.salvar(id, { oculta: true }) : extras.del(id)),
    criar: (nome, pessoal) => (pessoal ? meus : extras).salvar(`${pessoal ? 'eu-' : 'g'}${new Date().getTime()}`, { nome }),
  }
}

const CADEADO = 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5V11Z'
const ITENS = 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01'
const Icone = ({ pessoal }) => (
  <span className={`grid size-9 shrink-0 place-items-center rounded-[10px] text-white ${pessoal ? 'bg-violet-500' : 'bg-green-500'}`}>
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={pessoal ? CADEADO : ITENS} /></svg>
  </span>
)

export function Indice({ compras, abrir }) {
  const { todos, renomear, apagar, criar } = useGrupos()
  const salvas = useLista('casal/dados/listas')
  const minhasSalvas = useLista(privado('listas'))
  const [folha, setFolha] = useState(null)
  const [confirma, setConfirma] = useState(false)
  const [aviso, setAviso] = useState('')
  const dosItens = (id) => compras.itens.filter((i) => (i.lista || '') === id)
  const abrirFolha = (dados) => { setConfirma(false); setFolha(dados) }
  const enviar = (e) => {
    e.preventDefault()
    const nome = folha.nome.trim()
    if (!nome) return
    if (folha.novo) criar(nome, folha.pessoal)
    else renomear(folha.id, nome)
    setFolha(null)
  }
  const guardar = () => {
    const itens = dosItens(folha.id).map((i) => ({ texto: i.texto, qtd: i.qtd || 1, categoria: i.categoria || '' }))
    ;(folha.pessoal ? minhasSalvas : salvas).add({ nome: folha.nome, itens })
    setAviso(`“${folha.nome}” foi guardada nas listas salvas.`)
    setFolha(null)
  }
  const excluir = () => {
    if (!confirma) return setConfirma(true)
    dosItens(folha.id).forEach((i) => compras.del(i.id))
    apagar(folha.id)
    setFolha(null)
  }
  const secoes = [[false, 'Nossas listas', 'Vocês dois veem e editam.'], [true, 'Só minhas', 'Apenas você vê.']]
  return (
    <div className="space-y-6">
      {aviso && <p role="status" className="text-sm text-green-600">{aviso}</p>}
      {secoes.map(([pessoal, titulo, texto]) => (
        <section key={titulo} className="space-y-2">
          <div>
            <h3 className="font-bold">{titulo}</h3>
            <p className="text-xs opacity-50">{texto}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {todos.filter((g) => !!g.pessoal === pessoal).map((g) => {
              const itens = dosItens(g.id)
              const faltam = itens.filter((i) => !i.feito)
              return (
                <div key={g.id} className="cartao relative flex flex-col gap-3">
                  <button onClick={() => abrir(g.id)} className="flex items-center gap-3 pr-8 text-left">
                    <Icone pessoal={pessoal} />
                    <span className="min-w-0">
                      <b className="block truncate">{g.nome}</b>
                      <small className="block opacity-50">{faltam.length ? `${faltam.length} por comprar` : itens.length ? 'Tudo comprado' : 'Vazia'}</small>
                    </span>
                  </button>
                  <button aria-label={`Opções de ${g.nome}`} onClick={() => abrirFolha({ id: g.id, nome: g.nome, pessoal })} className="absolute top-2 right-2 size-8 rounded-full opacity-50 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10">•••</button>
                  <p className="truncate text-sm opacity-60">{faltam.slice(0, 4).map((i) => i.texto).join(', ') || 'Toque para abrir'}</p>
                  <div className="h-1 rounded-full bg-black/10 dark:bg-white/10"><div className={`h-full rounded-full ${pessoal ? 'bg-violet-500' : 'bg-green-500'}`} style={{ width: `${itens.length ? (1 - faltam.length / itens.length) * 100 : 0}%` }} /></div>
                </div>
              )
            })}
            <button onClick={() => abrirFolha({ novo: true, nome: '', pessoal })} className="min-h-24 rounded-2xl border border-dashed border-current/20 text-sm text-blue-500 hover:bg-blue-500/5">+ Nova lista</button>
          </div>
        </section>
      ))}
      {folha && (
        <Folha fechar={() => setFolha(null)}>
          <form onSubmit={enviar} className="clear-both space-y-3 pt-3">
            <h2 className="text-xl font-bold">{folha.novo ? 'Nova lista' : 'Opções da lista'}</h2>
            <input autoFocus={folha.novo} value={folha.nome} onChange={(e) => setFolha({ ...folha, nome: e.target.value })} placeholder="Nome da lista" aria-label="Nome da lista" className="campo" />
            {folha.novo && (
              <label className="flex items-center justify-between gap-3">
                <span>Só eu posso ver<small className="block opacity-50">{folha.pessoal ? 'Fica em “Só minhas”' : 'Fica em “Nossas listas”'}</small></span>
                <button type="button" role="switch" aria-checked={folha.pessoal} aria-label="Só eu posso ver" onClick={() => setFolha({ ...folha, pessoal: !folha.pessoal })} className={`h-8 w-14 shrink-0 rounded-full p-1 ${folha.pessoal ? 'bg-blue-500' : 'bg-black/15 dark:bg-white/20'}`}>
                  <span className={`block size-6 rounded-full bg-white shadow transition-transform ${folha.pessoal ? 'translate-x-6' : ''}`} />
                </button>
              </label>
            )}
            <button disabled={!folha.nome.trim()} className="botao w-full disabled:opacity-40">{folha.novo ? 'Criar lista' : 'Salvar nome'}</button>
            {!folha.novo && !!dosItens(folha.id).length && <button type="button" onClick={guardar} className="w-full text-blue-500">Guardar como lista salva</button>}
            {!folha.novo && folha.id !== '' && <button type="button" onClick={excluir} className="w-full text-red-500">{confirma ? 'Toque de novo para excluir a lista e os itens' : 'Excluir lista'}</button>}
          </form>
        </Folha>
      )}
    </div>
  )
}

// seletor das listas de compras; "apagar" só é passado na tela de Compras
export default function Grupos({ atual, escolher, contar, apagar }) {
  const extras = useLista('casal/dados/grupos')
  const { todos } = useGrupos()
  const [nova, setNova] = useState(null)
  const [confirma, setConfirma] = useState('')
  const criar = (e) => {
    e.preventDefault()
    if (!nova.trim()) return
    const id = `g${new Date().getTime()}`
    extras.salvar(id, { nome: nova.trim() })
    setNova(null)
    escolher(id)
  }
  const chip = 'shrink-0 rounded-full px-3 py-1.5 text-sm'
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {todos.filter((g) => !g.pessoal).map((g) => (
          <button type="button" key={g.id} onClick={() => escolher(g.id)} className={`${chip} ${atual === g.id ? 'bg-blue-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>
            {g.nome}{!!contar?.(g.id) && <small className="ml-1.5 opacity-60">{contar(g.id)}</small>}
          </button>
        ))}
        <button type="button" onClick={() => setNova(nova === null ? '' : null)} className={`${chip} text-blue-500`}>+ Nova lista</button>
      </div>
      {nova !== null && (
        <form onSubmit={criar} className="flex gap-2">
          <input autoFocus value={nova} onChange={(e) => setNova(e.target.value)} placeholder="Nome da lista" aria-label="Nome da lista" className="campo" />
          <button className="botao shrink-0">Criar</button>
        </form>
      )}
      {apagar && extras.itens.some((g) => g.id === atual) && (
        <button type="button" onClick={() => { if (confirma !== atual) return setConfirma(atual); apagar(atual); extras.del(atual) }} className="text-sm text-red-500">
          {confirma === atual ? 'Toque de novo para excluir (os itens vão para Mercado)' : 'Excluir esta lista'}
        </button>
      )}
    </div>
  )
}
