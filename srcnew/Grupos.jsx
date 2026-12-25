import { useState } from 'react'
import { useLista } from './data'

const PADRAO = [{ id: '', nome: 'Mercado' }, { id: 'mes', nome: 'Compra do mês' }, { id: 'padaria', nome: 'Padaria' }, { id: 'farmacia', nome: 'Farmácia' }]

const chave = (id) => id || 'mercado'

// listas padrão + criadas; renomear e excluir também valem para as padrão
export function useGrupos() {
  const g = useLista('casal/dados/grupos')
  const por = Object.fromEntries(g.itens.map((x) => [x.id, x]))
  const listas = [
    ...PADRAO.map((p) => ({ ...p, ...por[chave(p.id)], id: p.id })),
    ...g.itens.filter((x) => !PADRAO.some((p) => chave(p.id) === x.id)),
  ].filter((x) => !x.excluida)
  return {
    listas,
    criar: (nome) => { const id = `g${new Date().getTime()}`; g.salvar(id, { nome }); return id },
    renomear: (id, nome) => g.salvar(chave(id), { nome }),
    excluir: (id) => g.salvar(chave(id), { excluida: true }),
  }
}

// seletor das listas de compras
export default function Grupos({ atual, escolher, contar }) {
  const { listas, criar: novaLista } = useGrupos()
  const [nova, setNova] = useState(null)
  const criar = (e) => {
    e.preventDefault()
    if (!nova.trim()) return
    escolher(novaLista(nova.trim()))
    setNova(null)
  }
  const chip = 'shrink-0 rounded-full px-3 py-1.5 text-sm'
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {listas.map((g) => (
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
    </div>
  )
}
