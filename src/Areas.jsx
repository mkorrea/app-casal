import { useState } from 'react'
import { useLista, categoria, NOMES_CATEGORIAS } from './data'
import Seletor from './Seletor'

const dados = (e) => {
  e.preventDefault()
  const d = Object.fromEntries(new FormData(e.target))
  e.target.reset()
  return d
}
const Apagar = ({ onClick }) => (
  <button aria-label="Apagar" onClick={onClick} className="ml-auto px-2 text-xl opacity-40 hover:text-red-500 hover:opacity-100">×</button>
)
const Aviso = ({ lista, vazio }) => lista.erro
  ? <p role="alert" className="cartao text-red-500">Erro ao carregar ({lista.erro}). Confira as regras do Firestore.</p>
  : !lista.itens.length && <p className="py-6 text-center opacity-60">{vazio}</p>

function Item({ lista, i, compras }) {
  return (
    <li className="cartao flex items-center gap-3">
      <input type="checkbox" checked={i.feito} onChange={() => lista.set(i.id, { feito: !i.feito })} className="size-5 accent-blue-500" />
      <span className={`flex-1 ${i.feito ? 'line-through opacity-50' : ''}`}>{i.texto}</span>
      {compras && (
        <span className="ml-auto flex items-center gap-2">
          <button aria-label="Diminuir" onClick={() => lista.set(i.id, { qtd: Math.max(1, (i.qtd || 1) - 1) })} className="size-7 rounded-full bg-black/10 dark:bg-white/15">−</button>
          <b>{i.qtd || 1}</b>
          <button aria-label="Aumentar" onClick={() => lista.set(i.id, { qtd: (i.qtd || 1) + 1 })} className="size-7 rounded-full bg-black/10 dark:bg-white/15">+</button>
        </span>
      )}
      <Apagar onClick={() => lista.del(i.id)} />
    </li>
  )
}

export function Tarefas({ caminho, compras }) {
  const lista = useLista(caminho)
  const [cat, setCat] = useState('Automática')
  const grupos = Object.groupBy(lista.itens, (i) => (compras ? i.categoria || categoria(i.texto) : 'tudo'))
  const salvar = (e) => {
    const { texto, qtd } = dados(e)
    if (texto.trim()) lista.add({ texto: texto.trim(), feito: false, ...(compras && { qtd: +qtd || 1 }), ...(cat !== 'Automática' && { categoria: cat }) })
  }
  return (
    <div className="space-y-4">
      <form onSubmit={salvar} className="flex flex-wrap gap-2">
        <input name="texto" className="campo flex-1 basis-40" placeholder={compras ? 'Ex.: leite' : 'Nova tarefa'} />
        {compras && <input name="qtd" type="number" min="1" placeholder="Qtd" aria-label="Quantidade" className="campo w-20" />}
        {compras && <Seletor valor={cat} mudar={setCat} opcoes={['Automática', ...NOMES_CATEGORIAS]} />}
        <button className="botao">Adicionar</button>
      </form>
      <Aviso lista={lista} vazio={compras ? 'A lista está vazia.' : 'Nenhuma tarefa ainda.'} />
      {Object.entries(grupos).map(([nome, itens]) => (
        <section key={nome}>
          {compras && <h3 className="mb-1 px-1 font-semibold">{nome}</h3>}
          <ul className="space-y-2">{itens.map((i) => <Item key={i.id} lista={lista} i={i} compras={compras} />)}</ul>
        </section>
      ))}
      {lista.itens.some((i) => i.feito) && (
        <button onClick={() => lista.itens.filter((i) => i.feito).forEach((i) => lista.del(i.id))} className="text-blue-500">Limpar concluídos</button>
      )}
    </div>
  )
}

export function Notas({ caminho }) {
  const lista = useLista(caminho)
  const cores = ['bg-yellow-200/70', 'bg-pink-200/70', 'bg-sky-200/70', 'bg-green-200/70']
  return (
    <div className="space-y-4">
      <button onClick={() => lista.add({ texto: '', cor: lista.itens.length % 4 })} className="botao">Nova nota</button>
      <Aviso lista={lista} vazio="Crie a primeira nota." />
      <div className="grid gap-3 sm:grid-cols-2">
        {lista.itens.map((n) => (
          <div key={n.id} className={`flex flex-col rounded-2xl p-3 text-neutral-900 ${cores[n.cor]}`}>
            <textarea key={n.texto} defaultValue={n.texto} rows={5} placeholder="Escreva aqui"
              onBlur={(e) => e.target.value !== n.texto && lista.set(n.id, { texto: e.target.value })}
              className="resize-none bg-transparent outline-none" />
            <Apagar onClick={() => confirm('Apagar esta nota?') && lista.del(n.id)} />
          </div>
        ))}
      </div>
    </div>
  )
}

