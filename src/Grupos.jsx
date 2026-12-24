import { useState } from 'react'
import { useLista } from './data'

const PADRAO = [{ id: '', nome: 'Mercado' }, { id: 'mes', nome: 'Compra do mês' }, { id: 'padaria', nome: 'Padaria' }, { id: 'farmacia', nome: 'Farmácia' }]

// seletor das listas de compras; "apagar" só é passado na tela de Compras
export default function Grupos({ atual, escolher, contar, apagar }) {
  const extras = useLista('casal/dados/grupos')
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
        {[...PADRAO, ...extras.itens].map((g) => (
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
