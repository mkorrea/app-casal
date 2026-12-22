import { useState } from 'react'
import { useLista, categoria, NOMES_CATEGORIAS } from './data'
import { useGoogle } from './google'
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
        {compras && <input name="qtd" type="number" min="1" placeholder="Qtd" aria-label="Quantidade" className="campo !w-20" />}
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
  const google = useGoogle()
  const todos = [...lista.itens, ...google.eventos]
  const hoje = iso(new Date())
  const [dia, setDia] = useState(hoje)
  const [mes, setMes] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
  const mudar = (n) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1))
  const doDia = todos.filter((e) => e.data === dia).sort((a, b) => a.hora.localeCompare(b.hora))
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
            const evs = todos.filter((e) => e.data === d)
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
      <button onClick={google.conectar} className="cartao w-full text-blue-500">{google.eventos.length ? 'Atualizar Google Agenda' : 'Conectar Google Agenda'}</button>
      {google.erro && <p role="alert" className="text-red-500">{google.erro}</p>}
      <form onSubmit={(e) => lista.add({ ...dados(e), data: dia })} className="flex flex-wrap gap-2">
        <input name="titulo" required className="campo flex-1 basis-40" placeholder="Compromisso ou lembrete" />
        <input name="hora" type="time" aria-label="Horário" className="campo !w-32" />
        <button className="botao">Adicionar</button>
      </form>
      <Aviso lista={{ ...lista, itens: doDia }} vazio="Nada marcado neste dia." />
      {doDia.map((ev) => (
        <div key={ev.id} className="cartao flex items-center gap-3 border-l-4 border-indigo-500">
          <span>{ev.hora} {ev.titulo}</span>
          {ev.google ? <a href={ev.link} target="_blank" rel="noreferrer" className="ml-auto text-sm text-blue-500">Do Google</a> : <>
          <a href={linkGoogle(ev)} target="_blank" rel="noreferrer" className="ml-auto text-sm text-blue-500">Lembrar no Google Agenda</a>
          <button aria-label="Apagar" onClick={() => lista.del(ev.id)} className="opacity-40">×</button>
          </>}
        </div>
      ))}
    </div>
  )
}

