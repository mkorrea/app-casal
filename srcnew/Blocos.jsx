import { useState } from 'react'
import { useLista } from './data'
import { useGrupos } from './Grupos'

export default function Blocos({ tudo, abrir }) {
  const { listas, criar, renomear, excluir } = useGrupos()
  const salvas = useLista('casal/dados/listas')
  const [nova, setNova] = useState('')
  const [edit, setEdit] = useState(null)
  const [confirma, setConfirma] = useState(null)
  const [salva, setSalva] = useState(null)
  const acao = 'flex-1 rounded-lg py-1.5 hover:bg-blue-500/10 disabled:opacity-30'
  const novaLista = (e) => { e.preventDefault(); if (nova.trim()) criar(nova.trim()); setNova('') }
  const renomeia = (e) => { e.preventDefault(); if (edit.nome.trim()) renomear(edit.id, edit.nome.trim()); setEdit(null) }
  const guardar = (g, itens) => { salvas.add({ nome: g.nome, itens: itens.map((i) => ({ texto: i.texto, qtd: i.qtd || 1, categoria: i.categoria || '' })) }); setSalva(g.id) }
  return (
    <div className="space-y-4">
      <form onSubmit={novaLista} className="flex gap-2">
        <input value={nova} onChange={(e) => setNova(e.target.value)} placeholder="Nome da nova lista" aria-label="Nome da nova lista" className="campo" />
        <button className="botao shrink-0">Criar lista</button>
      </form>
      <ul className="grid gap-3 sm:grid-cols-2">
        {listas.map((g) => {
          const itens = tudo.itens.filter((i) => (i.lista || '') === g.id)
          const faltam = itens.filter((i) => !i.feito)
          return (
            <li key={g.id} className="cartao flex min-h-36 flex-col gap-2">
              {edit?.id === g.id ? (
                <form onSubmit={renomeia} className="flex flex-1 items-start gap-2">
                  <input autoFocus value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} aria-label="Nome da lista" className="campo" />
                  <button className="botao">OK</button>
                </form>
              ) : (
                <button onClick={() => abrir(g.id)} className="min-w-0 flex-1 text-left">
                  <b className="block text-lg">{g.nome}</b>
                  <small className="opacity-60">{itens.length ? `${faltam.length} de ${itens.length} para comprar` : 'Lista vazia'}</small>
                  <span className="block truncate text-sm opacity-50">{faltam.map((i) => i.texto).join(', ')}</span>
                </button>
              )}
              <div className="flex border-t border-current/10 pt-1 text-sm">
                <button onClick={() => setEdit({ id: g.id, nome: g.nome })} className={acao}>Editar</button>
                <button disabled={!itens.length} onClick={() => guardar(g, itens)} className={acao}>{salva === g.id ? 'Salva ✓' : 'Salvar'}</button>
                <button onClick={() => { if (confirma !== g.id) return setConfirma(g.id); itens.forEach((i) => tudo.del(i.id)); excluir(g.id) }} className={`${acao} text-red-500`}>{confirma === g.id ? `Apagar ${itens.length} itens?` : 'Excluir'}</button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
