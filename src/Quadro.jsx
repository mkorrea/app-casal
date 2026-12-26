import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLista } from './data'
import { Folha } from './Fitness'
import './scrollbar.css'

const CORES = ['#8e8e93', '#ff453a', '#ff9f0a', '#30d158', '#0a84ff', '#bf5af2', '#ff375f']
// blocos antigos: só aparecem enquanto ainda tiverem cartões
const ANTIGOS = [{ id: 'todo', nome: 'A fazer', cor: '#0a84ff' }, { id: 'doing', nome: 'Fazendo', cor: '#ff9f0a' }, { id: 'done', nome: 'Feito', cor: '#30d158' }]
const DATAS = ['Atrasadas', 'Hoje', 'Próximos 7 dias', 'Depois', 'Sem data', 'Concluídas']
const dia = (n = 0) => new Date(Date.now() + n * 864e5).toLocaleDateString('sv')
const porData = (t) => t.feito ? 'Concluídas' : !t.data ? 'Sem data' : t.data < dia() ? 'Atrasadas' : t.data === dia() ? 'Hoje' : t.data <= dia(7) ? 'Próximos 7 dias' : 'Depois'
const ordem = (t) => t.ordem ?? (t.criado?.seconds || 0) * 1000

const Cores = ({ valor, mudar }) => (
  <div className="flex gap-2">
    {CORES.map((c) => <button type="button" key={c} aria-label={`Cor ${c}`} aria-pressed={valor === c} onClick={() => mudar(c)} style={{ background: c }} className={`size-7 rounded-full ${valor === c ? 'ring-3 ring-blue-500/50 ring-offset-2' : ''}`} />)}
  </div>
)

export default function Quadro({ caminho }) {
  const lista = useLista(caminho)
  const extras = useLista(`${caminho}-colunas`)
  const [vista, setVista] = useState('Quadro')
  const [busca, setBusca] = useState('')
  const [edit, setEdit] = useState(null)
  const [drag, setDrag] = useState(null)
  const [apagar, setApagar] = useState('')
  const quadro = useRef(null)
  const moveu = useRef(false)
  const [moveuAtivo, setMoveuAtivo] = useState(false)
  const [bloco, setBloco] = useState(null)
  const [sobre, setSobre] = useState(null)

  const proprias = extras.itens.filter((c) => !ANTIGOS.some((a) => a.id === c.id))
  const colDe = (t) => proprias.some((c) => c.id === t.coluna) || ANTIGOS.some((a) => a.id === t.coluna) ? t.coluna : t.feito ? 'done' : 'todo'
  const antigos = ANTIGOS.filter((a) => lista.itens.some((t) => colDe(t) === a.id)).map((a) => ({ ...a, ...extras.itens.find((c) => c.id === a.id) }))
  const colunas = [...antigos, ...proprias].sort((a, b) => (a.pos ?? 99) - (b.pos ?? 99))
  const visiveis = lista.itens.filter((t) => t.texto.toLowerCase().includes(busca.toLowerCase())).sort((a, b) => ordem(a) - ordem(b))
  const blocos = vista === 'Quadro'
    ? colunas.map((c) => ({ ...c, cards: visiveis.filter((t) => colDe(t) === c.id) }))
    : DATAS.map((d) => ({ id: d, nome: d, cor: d === 'Atrasadas' ? '#ff453a' : '#0a84ff', cards: visiveis.filter((t) => porData(t) === d).sort((a, b) => `${a.data}${a.hora || '99'}`.localeCompare(`${b.data}${b.hora || '99'}`)) })).filter((b) => b.cards.length)

  const mover = (id, col, antes) => {
    if (id === antes) return
    const l = lista.itens.filter((t) => t.id !== id && colDe(t) === col).sort((a, b) => ordem(a) - ordem(b))
    const i = l.findIndex((t) => t.id === antes)
    const o = i < 0 ? new Date().getTime() : i === 0 ? ordem(l[0]) - 1000 : (ordem(l[i - 1]) + ordem(l[i])) / 2
    lista.set(id, { coluna: col, ordem: o })
  }
  const pegar = (e, t) => {
    moveu.current = false
    setMoveuAtivo(false)
    if (vista !== 'Quadro' || e.target.closest('button') || (e.pointerType !== 'mouse' && !e.target.closest('[data-alca]'))) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ id: t.id, texto: t.texto, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY })
  }
  const arrastar = (e) => {
    if (!drag) return
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) {
      moveu.current = true
      setMoveuAtivo(true)
    }
    const q = quadro.current.getBoundingClientRect()
    if (e.clientX > q.right - 40) quadro.current.scrollLeft += 14
    if (e.clientX < q.left + 40) quadro.current.scrollLeft -= 14
    setDrag({ ...drag, x: e.clientX, y: e.clientY })
  }
  const soltar = (e) => {
    if (!drag) return
    const alvo = document.elementFromPoint(e.clientX, e.clientY)
    const col = alvo?.closest('[data-col]')?.dataset.col
    if (moveu.current && col) mover(drag.id, col, alvo.closest('[data-card]')?.dataset.card)
    setDrag(null)
    setMoveuAtivo(false)
  }
  const blocoEm = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-col]')?.dataset.col
  const arrastarBloco = (e) => {
    if (!bloco) return
    const q = quadro.current.getBoundingClientRect()
    if (e.clientX > q.right - 40) quadro.current.scrollLeft += 14
    if (e.clientX < q.left + 40) quadro.current.scrollLeft -= 14
    setSobre(blocoEm(e))
  }
  const soltarBloco = (e) => {
    const alvo = blocoEm(e)
    if (bloco && alvo && alvo !== bloco) {
      const ids = colunas.map((c) => c.id)
      const para = ids.indexOf(alvo)
      ids.splice(para, 0, ...ids.splice(ids.indexOf(bloco), 1))
      ids.forEach((id, pos) => extras.salvar(id, { pos }))
    }
    setBloco(null)
    setSobre(null)
  }
  const criar = (e, col) => {
    e.preventDefault()
    const texto = e.target.texto.value.trim()
    if (texto) lista.add({ texto, coluna: col, feito: false, ordem: new Date().getTime() })
    e.target.reset()
  }
  const salvar = () => {
    if (!edit.texto.trim()) return
    const { id, texto, desc = '', data = '', hora = '', cor = '', coluna } = edit
    // horário sem data vale para hoje
    lista.set(id, { texto: texto.trim(), desc, data: data || (hora ? dia() : ''), hora, cor, coluna })
    setEdit(null)
  }
  const apagarBloco = (c) => {
    if (apagar !== c.id) return setApagar(c.id)
    const destino = colunas.find((x) => x.id !== c.id)
    lista.itens.filter((t) => colDe(t) === c.id).forEach((t) => destino ? lista.set(t.id, { coluna: destino.id }) : lista.del(t.id))
    extras.del(c.id)
    setApagar('')
  }

  const cartao = (t) => (
              <div key={t.id} data-card={t.id} role="button" tabIndex={0} onPointerDown={(e) => pegar(e, t)} onPointerMove={arrastar} onPointerUp={soltar} onPointerCancel={() => setDrag(null)}
                onClick={() => !moveu.current && setEdit({ ...t, coluna: colDe(t) })} onKeyDown={(e) => e.key === 'Enter' && setEdit({ ...t, coluna: colDe(t) })}
                style={{ borderColor: t.cor || 'transparent' }} className={`flex cursor-pointer items-start gap-2 rounded-xl border-l-4 bg-white p-2.5 text-sm shadow-sm select-none hover:shadow-md dark:bg-white/15 ${drag?.id === t.id ? 'opacity-40' : ''}`}>
                <button aria-label="Concluir" onClick={(e) => { e.stopPropagation(); lista.set(t.id, { feito: !t.feito, coluna: colDe(t) }) }} className={`grid size-5 shrink-0 place-items-center rounded-full border-2 text-[10px] text-white ${t.feito ? 'border-blue-500 bg-blue-500' : 'border-neutral-400 bg-white hover:border-blue-500 hover:bg-blue-100 dark:bg-transparent dark:hover:bg-blue-500/25'}`}>{t.feito && '✓'}</button>
                <span className="min-w-0 flex-1 wrap-break-word">
                  <span className={t.feito ? 'line-through opacity-50' : ''}>{t.texto}</span>
                  {(t.data || t.hora) && <small className={`block ${!t.feito && t.data && t.data <= dia() ? 'font-semibold text-red-500' : 'opacity-50'}`}>{[t.data?.split('-').reverse().join('/'), t.hora].filter(Boolean).join(' às ')}</small>}
                  {t.desc && <small className="block truncate opacity-50">{t.desc}</small>}
                </span>
                {vista === 'Quadro' && <span data-alca aria-hidden="true" className="cursor-grab touch-none px-1 opacity-40">⠿</span>}
              </div>
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <div className="flex rounded-xl bg-black/10 p-1 dark:bg-white/10">
          {['Quadro', 'Por data'].map((v) => <button key={v} onClick={() => setVista(v)} className={`rounded-lg px-3 py-1 text-sm ${vista === v ? 'bg-white shadow dark:bg-white/20' : 'opacity-60'}`}>{v}</button>)}
        </div>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar" className="campo flex-1 basis-32" />
      </div>
      {(lista.erro || extras.erro) && <p role="alert" className="text-red-500">Erro: {lista.erro || extras.erro}</p>}
      {vista === 'Quadro' && !colunas.length && <p className="text-sm opacity-50">Crie um bloco para começar.</p>}
      <div ref={quadro} className="-mb-4 flex min-h-0 flex-1 items-start gap-3 overflow-auto pb-2 md:-mb-5">
        {blocos.map((c) => (
          <div key={c.id} data-col={vista === 'Quadro' ? c.id : undefined} className={`w-64 shrink-0 space-y-2 rounded-2xl bg-black/5 p-2 transition dark:bg-white/5 ${bloco === c.id ? 'opacity-50' : ''} ${bloco && sobre === c.id && bloco !== c.id ? 'ring-2 ring-blue-500' : ''}`}>
            <div className="flex items-center gap-2 px-1">
              {vista === 'Quadro' && <span title="Arraste para mover o bloco" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setBloco(c.id) }} onPointerMove={arrastarBloco} onPointerUp={soltarBloco} onPointerCancel={() => setBloco(null)} className="cursor-grab touch-none px-1 opacity-40 select-none hover:opacity-100">⠿</span>}
              <button aria-label="Mudar cor do bloco" disabled={vista !== 'Quadro'} onClick={() => extras.salvar(c.id, { cor: CORES[(CORES.indexOf(c.cor) + 1) % CORES.length] })} style={{ background: c.cor }} className="size-3 shrink-0 rounded-full" />
              <input key={c.nome} defaultValue={c.nome} readOnly={vista !== 'Quadro'} aria-label="Nome do bloco" onBlur={(e) => e.target.value.trim() && e.target.value !== c.nome && extras.salvar(c.id, { nome: e.target.value.trim() })} className="w-full min-w-0 bg-transparent font-semibold outline-none" />
              <span className="text-xs opacity-50">{c.cards.length}</span>
              {vista === 'Quadro' && <button aria-label="Apagar bloco" onClick={() => apagarBloco(c)} className="shrink-0 text-red-500">{apagar === c.id ? (colunas.length === 1 && c.cards.length ? 'Apagar tudo?' : 'Apagar?') : '×'}</button>}
            </div>
            {c.cards.filter((t) => vista !== 'Quadro' || !t.feito).map(cartao)}
            {vista === 'Quadro' && (
              <form onSubmit={(e) => criar(e, c.id)}><input name="texto" placeholder="+ Adicionar cartão" aria-label={`Novo cartão em ${c.nome}`} className="w-full rounded-xl bg-transparent px-2 py-1.5 text-sm outline-none focus:bg-white dark:focus:bg-white/15" /></form>
            )}
            {vista === 'Quadro' && c.cards.some((t) => t.feito) && (
              <>
                <hr className="mx-2 border-neutral-400/40" />
                {c.cards.filter((t) => t.feito).map(cartao)}
              </>
            )}
          </div>
        ))}
        {vista === 'Quadro' && (
          <form onSubmit={(e) => { e.preventDefault(); const nome = e.target.nome.value.trim(); if (nome) extras.add({ nome, cor: CORES[5] }); e.target.reset() }} className="w-52 shrink-0">
            <input name="nome" placeholder="+ Novo bloco" aria-label="Novo bloco" className="campo" />
          </form>
        )}
      </div>
      {drag && moveuAtivo && createPortal(<div style={{ left: drag.x, top: drag.y }} className="pointer-events-none fixed z-50 w-52 rotate-3 rounded-xl bg-white p-3 text-sm text-neutral-900 shadow-2xl">{drag.texto}</div>, document.body)}
      {edit && (
        <Folha fechar={() => setEdit(null)}>
          <div className="clear-both space-y-3 pt-3">
            <input value={edit.texto} onChange={(e) => setEdit({ ...edit, texto: e.target.value })} aria-label="Título" className="campo font-semibold" />
            <textarea value={edit.desc || ''} onChange={(e) => setEdit({ ...edit, desc: e.target.value })} placeholder="Descrição" rows={3} className="campo" />
            <div className="flex gap-2">
              <input type="date" value={edit.data || ''} onChange={(e) => setEdit({ ...edit, data: e.target.value })} aria-label="Data" className="campo min-w-0 flex-1" />
              <input type="time" value={edit.hora || ''} onChange={(e) => setEdit({ ...edit, hora: e.target.value })} aria-label="Horário" className="campo min-w-0 flex-1" />
            </div>
            <div className="flex flex-wrap gap-2">
              {colunas.map((c) => <button key={c.id} onClick={() => setEdit({ ...edit, coluna: c.id })} className={`rounded-full px-3 py-1 text-sm ${edit.coluna === c.id ? 'bg-blue-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>{c.nome}</button>)}
            </div>
            <Cores valor={edit.cor} mudar={(cor) => setEdit({ ...edit, cor })} />
            <button onClick={salvar} className="botao w-full">Salvar</button>
            <button onClick={() => { if (apagar !== edit.id) return setApagar(edit.id); lista.del(edit.id); setEdit(null) }} className="w-full text-red-500">{apagar === edit.id ? 'Toque de novo para apagar' : 'Apagar tarefa'}</button>
          </div>
        </Folha>
      )}
    </div>
  )
}
