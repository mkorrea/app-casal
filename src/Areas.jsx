import { useState } from 'react'
import { useLista } from './data'

export function Tarefas({ caminho }) {
  const lista = useLista(caminho)
  const [texto, setTexto] = useState('')
  const salvar = (e) => {
    e.preventDefault()
    if (!texto.trim()) return
    lista.add({ texto: texto.trim(), feito: false })
    setTexto('')
  }
  const feitos = lista.itens.filter((i) => i.feito)
  return (
    <div className="space-y-3">
      <form onSubmit={salvar} className="flex items-center gap-2 rounded-full bg-white/70 p-1.5 pl-4 shadow-sm focus-within:ring-3 focus-within:ring-blue-500/40 dark:bg-white/10">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nova tarefa" aria-label="Nova tarefa" className="w-full min-w-0 bg-transparent text-base outline-none" />
        <button aria-label="Adicionar" disabled={!texto.trim()} className="size-9 shrink-0 rounded-full bg-blue-500 text-xl text-white disabled:opacity-30">+</button>
      </form>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {!lista.itens.length && <p className="py-6 text-center opacity-50">Nenhuma tarefa ainda.</p>}
      <ul className="space-y-2">
        {[...lista.itens].sort((a, b) => a.feito - b.feito).map((i) => (
          <li key={i.id} className="flex items-center rounded-2xl bg-white/60 transition hover:bg-white hover:shadow-md dark:bg-white/10 dark:hover:bg-white/15">
            <button aria-pressed={i.feito} onClick={() => lista.set(i.id, { feito: !i.feito })} className="flex min-w-0 flex-1 items-center gap-3 p-3.5 text-left">
              <span className={`grid size-6 shrink-0 place-items-center rounded-full border-2 text-xs text-white ${i.feito ? 'border-blue-500 bg-blue-500' : 'border-current/25'}`}>{i.feito && '✓'}</span>
              <span className={`wrap-break-words ${i.feito ? 'line-through opacity-40' : ''}`}>{i.texto}</span>
            </button>
            <button aria-label={`Apagar ${i.texto}`} onClick={() => lista.del(i.id)} className="mr-2 size-8 rounded-full text-lg opacity-40 hover:bg-red-500 hover:text-white hover:opacity-100">×</button>
          </li>
        ))}
      </ul>
      {!!feitos.length && <button onClick={() => feitos.forEach((i) => lista.del(i.id))} className="text-sm text-blue-500">Limpar concluídas ({feitos.length})</button>}
    </div>
  )
}
