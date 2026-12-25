import { useState } from 'react'
import { useLista } from './data'

const PADRAO = [{ id: '', nome: 'Mercado' }, { id: 'mes', nome: 'Compra do mês' }, { id: 'padaria', nome: 'Padaria' }, { id: 'farmacia', nome: 'Farmácia' }]

export function useGrupos() {
  const extras = useLista('casal/dados/grupos')
  const chave = (id) => id || 'padrao'
  const todos = [...PADRAO.map((p) => ({ ...p, ...extras.itens.find((e) => e.id === chave(p.id)), id: p.id })), ...extras.itens.filter((e) => e.id !== 'padrao' && !PADRAO.some((p) => p.id === e.id))].filter((g) => !g.oculta)
  return {
    todos,
    renomear: (id, nome) => extras.salvar(chave(id), { nome }),
    apagar: (id) => (PADRAO.some((p) => p.id === id) ? extras.salvar(id, { oculta: true }) : extras.del(id)),
    criar: (nome) => extras.salvar(`g${new Date().getTime()}`, { nome }),
  }
}

export function Indice({ compras, abrir }) {
  const { todos, renomear, apagar, criar } = useGrupos()
  const salvas = useLista('casal/dados/listas')
  const [edit, setEdit] = useState(null)
  const [confirma, setConfirma] = useState(null)
  const [aviso, setAviso] = useState('')
  const enviar = (e) => {
    e.preventDefault()
    const nome = e.target.nome.value.trim()
    if (!nome) return
    if (edit !== null) renomear(edit, nome)
    else criar(nome)
    setEdit(null)
    e.target.reset()
  }
  const excluir = (id) => {
    if (confirma !== id) return setConfirma(id)
    compras.itens.filter((i) => (i.lista || '') === id).forEach((i) => compras.del(i.id))
    apagar(id)
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {todos.map((g) => {
          const itens = compras.itens.filter((i) => (i.lista || '') === g.id)
          const faltam = itens.filter((i) => !i.feito)
          return (
            <div key={g.id} className="cartao flex flex-col gap-2">
              <button onClick={() => abrir(g.id)} className="text-left">
                <b className="block text-lg">{g.nome}</b>
                <small className="opacity-50">{faltam.length} de {itens.length} por comprar</small>
                <span className="mt-1 block truncate text-sm opacity-70">{faltam.slice(0, 4).map((i) => i.texto).join(', ') || 'Toque para abrir'}</span>
              </button>
              <div className="h-1 rounded-full bg-black/10 dark:bg-white/10"><div className="h-full rounded-full bg-green-500" style={{ width: `${itens.length ? (1 - faltam.length / itens.length) * 100 : 0}%` }} /></div>
              <div className="flex gap-4 text-sm text-blue-500">
                <button onClick={() => setEdit(g.id)}>Editar</button>
                <button disabled={!itens.length} className="disabled:opacity-30" onClick={() => { salvas.add({ nome: g.nome, itens: itens.map((i) => ({ texto: i.texto, qtd: i.qtd || 1, categoria: i.categoria || '' })) }); setAviso(`“${g.nome}” salva nas listas salvas.`) }}>Salvar</button>
                {g.id !== '' && <button onClick={() => excluir(g.id)} className="ml-auto text-red-500">{confirma === g.id ? 'Confirmar' : 'Excluir'}</button>}
              </div>
            </div>
          )
        })}
      </div>
      {aviso && <p role="status" className="text-sm text-green-600">{aviso}</p>}
      <form key={edit ?? 'nova'} onSubmit={enviar} className="flex gap-2">
        <input name="nome" defaultValue={todos.find((g) => g.id === edit)?.nome || ''} placeholder="Nova lista" aria-label="Nome da lista" className="campo" />
        <button className="botao shrink-0">{edit === null ? 'Criar' : 'Renomear'}</button>
      </form>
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
        {todos.map((g) => (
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
