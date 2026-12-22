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

function Item({ lista, i }) {
  return (
    <li className="cartao flex items-center gap-3">
      <input type="checkbox" checked={i.feito} onChange={() => lista.set(i.id, { feito: !i.feito })} className="size-5 accent-blue-500" />
      <span className={i.feito ? 'line-through opacity-50' : ''}>{i.texto}</span>
      <Apagar onClick={() => lista.del(i.id)} />
    </li>
  )
}

export function Tarefas({ caminho, compras }) {
  const lista = useLista(caminho)
  const [cat, setCat] = useState('Automática')
  const grupos = Object.groupBy(lista.itens, (i) => (compras ? i.categoria || categoria(i.texto) : 'tudo'))
  const salvar = (e) => {
    const { texto } = dados(e)
    if (texto.trim()) lista.add({ texto: texto.trim(), feito: false, ...(cat !== 'Automática' && { categoria: cat }) })
  }
  return (
    <div className="space-y-4">
      <form onSubmit={salvar} className="flex flex-wrap gap-2">
        <input name="texto" className="campo flex-1 basis-40" placeholder={compras ? 'Ex.: leite' : 'Nova tarefa'} />
        {compras && <Seletor valor={cat} mudar={setCat} opcoes={['Automática', ...NOMES_CATEGORIAS]} />}
        <button className="botao">Adicionar</button>
      </form>
      <Aviso lista={lista} vazio={compras ? 'A lista está vazia.' : 'Nenhuma tarefa ainda.'} />
      {Object.entries(grupos).map(([nome, itens]) => (
        <section key={nome}>
          {compras && <h3 className="mb-1 px-1 font-semibold">{nome}</h3>}
          <ul className="space-y-2">{itens.map((i) => <Item key={i.id} lista={lista} i={i} />)}</ul>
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

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function linkGoogle(ev) {
  const dia = ev.data.replaceAll('-', '')
  let datas
  if (ev.hora) {
    const ini = `${dia}T${ev.hora.replace(':', '')}00`
    datas = `${ini}/${ini}`
  } else {
    const fim = new Date(ev.data + 'T12:00')
    fim.setDate(fim.getDate() + 1)
    datas = `${dia}/${iso(fim).replaceAll('-', '')}`
  }
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.titulo)}&dates=${datas}`
}

export function Agenda({ caminho }) {
  const lista = useLista(caminho)
  const hoje = iso(new Date())
  const [dia, setDia] = useState(hoje)
  const [mes, setMes] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
  const mudar = (n) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1))
  const doDia = lista.itens.filter((e) => e.data === dia).sort((a, b) => a.hora.localeCompare(b.hora))
  return (
    <div className="space-y-4">
      <div className="cartao">
        <div className="mb-2 flex items-center justify-between">
          <button aria-label="Mês anterior" onClick={() => mudar(-1)} className="px-3 text-2xl text-indigo-500">‹</button>
          <strong className="first-letter:uppercase">{mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</strong>
          <button aria-label="Próximo mês" onClick={() => mudar(1)} className="px-3 text-2xl text-indigo-500">›</button>
        </div>
        <div className="grid grid-cols-7 justify-items-center gap-y-1 text-sm">
          {[...'DSTQQSS'].map((l, i) => <span key={i} className="opacity-50">{l}</span>)}
          {Array.from({ length: mes.getDay() }, (_, i) => <span key={'v' + i} />)}
          {Array.from({ length: total }, (_, i) => {
            const d = iso(new Date(mes.getFullYear(), mes.getMonth(), i + 1))
            const evs = lista.itens.filter((e) => e.data === d)
            return (
              <button key={d} onClick={() => setDia(d)} title={evs.map((e) => `${e.hora} ${e.titulo}`).join('\n')}
                className={`flex h-14 w-full min-w-0 flex-col items-center rounded-lg pt-1 ${d === dia ? 'bg-indigo-500 text-white' : d === hoje ? 'font-bold text-indigo-500' : 'hover:bg-indigo-500/10'}`}>
                {i + 1}
                {evs[0] && <span className="w-full truncate px-0.5 text-[10px]">{evs[0].titulo}</span>}
                {evs.length > 1 && <span className="text-[9px] opacity-70">+{evs.length - 1}</span>}
              </button>
            )
          })}
        </div>
      </div>
      <form onSubmit={(e) => lista.add({ ...dados(e), data: dia })} className="flex flex-wrap gap-2">
        <input name="titulo" required className="campo flex-1 basis-40" placeholder="Compromisso ou lembrete" />
        <input name="hora" type="time" aria-label="Horário" className="campo !w-32" />
        <button className="botao">Adicionar</button>
      </form>
      <Aviso lista={{ ...lista, itens: doDia }} vazio="Nada marcado neste dia." />
      {doDia.map((ev) => (
        <div key={ev.id} className="cartao flex items-center gap-3 border-l-4 border-indigo-500">
          <span>{ev.hora} {ev.titulo}</span>
          <a href={linkGoogle(ev)} target="_blank" rel="noreferrer" className="ml-auto text-sm text-blue-500">Lembrar no Google Agenda</a>
          <button aria-label="Apagar" onClick={() => lista.del(ev.id)} className="opacity-40">×</button>
        </div>
      ))}
    </div>
  )
}

const reais = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function Interesses({ caminho }) {
  const lista = useLista(caminho)
  return (
    <div className="space-y-3">
      <form onSubmit={(e) => { const d = dados(e); lista.add({ ...d, preco: +d.preco, meta: +d.meta }) }} className="grid grid-cols-2 gap-2">
        <input name="nome" required placeholder="Produto" className="campo col-span-2" />
        <input name="link" type="url" placeholder="Link da loja" className="campo col-span-2" />
        <input name="preco" type="number" step="0.01" min="0" required placeholder="Preço atual" className="campo" />
        <input name="meta" type="number" step="0.01" min="0" required placeholder="Quero pagar" className="campo" />
        <button className="botao col-span-2">Acompanhar</button>
      </form>
      <Aviso lista={lista} vazio="Salve um produto que você quer comprar." />
      {lista.itens.map((p) => (
        <div key={p.id} className="cartao">
          <div className="flex items-center gap-2">
            <strong>{p.nome}</strong>
            {p.preco <= p.meta && <span className="rounded-full bg-green-500 px-2 text-xs text-white">No preço</span>}
            <Apagar onClick={() => lista.del(p.id)} />
          </div>
          <p className="text-sm opacity-70">Meta: {reais(p.meta)}</p>
          <div className="mt-1 flex items-center gap-3">
            <input key={p.preco} type="number" step="0.01" defaultValue={p.preco} aria-label="Preço atual" className="campo !w-32"
              onBlur={(e) => e.target.value && lista.set(p.id, { preco: +e.target.value })} />
            {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="text-blue-500">Ver na loja</a>}
          </div>
        </div>
      ))}
    </div>
  )
}

const lerIngredientes = (t) => t.split('\n').filter((l) => l.trim()).map((l) => {
  const [nome, kcal] = l.split('=')
  return { nome: nome.trim(), kcal: parseFloat(kcal?.replace(',', '.')) || 0 }
})

export function Receitas() {
  const lista = useLista('casal/dados/receitas')
  const compras = useLista('casal/dados/compras')
  const salvar = (e) => {
    const d = dados(e)
    lista.add({ nome: d.nome, porcoes: +d.porcoes || 1, ingredientes: lerIngredientes(d.ingredientes) })
  }
  return (
    <div className="space-y-3">
      <form onSubmit={salvar} className="space-y-2">
        <input name="nome" required placeholder="Nome da receita" className="campo" />
        <input name="porcoes" type="number" min="1" placeholder="Porções" className="campo" />
        <textarea name="ingredientes" required rows={4} className="campo" placeholder={'Um por linha, com as calorias:\n2 ovos = 140\n30 g aveia = 115'} />
        <button className="botao w-full">Salvar receita</button>
      </form>
      <Aviso lista={lista} vazio="Nenhuma receita salva." />
      {lista.itens.map((r) => {
        const kcal = r.ingredientes.reduce((s, i) => s + i.kcal, 0)
        return (
          <details key={r.id} className="cartao">
            <summary className="flex cursor-pointer justify-between gap-2">
              <strong>{r.nome}</strong>
              <span className="text-orange-500">{Math.round(kcal / r.porcoes)} kcal por porção</span>
            </summary>
            <ul className="my-2 text-sm">{r.ingredientes.map((i, n) => <li key={n}>{i.nome} ({i.kcal} kcal)</li>)}</ul>
            <p className="text-sm opacity-70">Total: {Math.round(kcal)} kcal</p>
            <div className="flex items-center gap-3">
              <button className="text-blue-500" onClick={() => { r.ingredientes.forEach((i) => compras.add({ texto: i.nome, feito: false })); alert('Ingredientes na lista de compras.') }}>Enviar para compras</button>
              <Apagar onClick={() => confirm('Apagar esta receita?') && lista.del(r.id)} />
            </div>
          </details>
        )
      })}
    </div>
  )
}
