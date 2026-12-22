import { useState } from 'react'
import { useLista } from './data'
import { INGREDIENTES, RECEITAS, TIPOS } from './receitas'

import Seletor from './Seletor'
import Numero from './Numero'
import { reduzir } from './utils/reduzir'

const CORES = {
  'Café da manhã': ['bg-amber-500', 'text-amber-500', 'border-amber-500'],
  'Almoço': ['bg-red-500', 'text-red-500', 'border-red-500'],
  'Lanche': ['bg-sky-500', 'text-sky-500', 'border-sky-500'],
  'Janta': ['bg-violet-500', 'text-violet-500', 'border-violet-500'],
  'Sobremesa': ['bg-pink-500', 'text-pink-500', 'border-pink-500'],
}
const calc = (ing, q) => (ing.kcal * q) / (ing.un === 'un' ? 1 : 100)

const limpo = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

export function Folha({ fechar, children }) {
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 md:items-center md:p-6" onClick={fechar}>
      <div role="dialog" onClick={(e) => e.stopPropagation()} className="max-h-[88%] w-full overflow-y-auto rounded-t-3xl bg-white p-5 text-neutral-900 shadow-2xl md:max-w-lg md:rounded-3xl dark:bg-neutral-900 dark:text-neutral-100">
        <button onClick={fechar} className="float-right font-semibold text-blue-500">Fechar</button>
        {children}
      </div>
    </div>
  )
}

function Nova({ base, salvar }) {
  const [tipo, setTipo] = useState(TIPOS[0])
  const [sel, setSel] = useState('')
  const [q, setQ] = useState('')
  const [itens, setItens] = useState([])
  const [porc, setPorc] = useState('1')
  const [ver, setVer] = useState(false)
  const [foto, setFoto] = useState('')
  const ing = base.find((i) => i.nome === sel)
  const incluir = () => {
    if (!ing || !(+q > 0)) return
    setItens([...itens, { nome: ing.nome, g: +q, un: ing.un, kcal: calc(ing, +q) }])
    setQ('')
  }
  const enviar = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    salvar({ ...d, tipo, foto, porcoes: +d.porcoes || 1, ingredientes: itens })
  }
  return (
    <form onSubmit={enviar} className="clear-both space-y-3 pt-3">
      <input name="nome" required placeholder="Nome da receita" className="campo" />
      <Seletor valor={tipo} mudar={setTipo} opcoes={TIPOS} />
      <div className="text-sm">Porções<Numero name="porcoes" rotulo="Porções" valor={porc} mudar={setPorc} /></div>
      {!base.length && <p className="text-sm">Cadastre primeiro na aba Ingredientes.</p>}
      <input value={sel} onChange={(e) => { setSel(e.target.value); setVer(true) }} onFocus={() => setVer(true)} placeholder="Digite o ingrediente" aria-label="Ingrediente" className="campo" />
      {ver && (
        <ul role="listbox" className="max-h-44 overflow-y-auto rounded-xl bg-black/5 p-1 dark:bg-white/10">
          {base.filter((i) => limpo(i.nome).includes(limpo(sel))).sort((a, b) => a.nome.localeCompare(b.nome)).map((i) => (
            <li key={i.id}><button type="button" onClick={() => { setSel(i.nome); setVer(false) }} className="flex w-full justify-between rounded-lg px-3 py-1.5 hover:bg-blue-500 hover:text-white"><span>{i.nome}</span><small>{i.kcal} kcal</small></button></li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Numero valor={q} mudar={setQ} passo={ing?.un === 'un' ? 1 : 10} rotulo={ing?.un === 'un' ? 'Unidades' : 'Gramas'} />
        <button type="button" onClick={incluir} className="botao">Incluir</button>
      </div>
      {itens.map((i, n) => (
        <p key={n} className="flex justify-between text-sm">{i.g} {i.un} de {i.nome}: {Math.round(i.kcal)} kcal
          <button type="button" onClick={() => setItens(itens.filter((_, x) => x !== n))} className="text-red-500">Remover</button>
        </p>
      ))}
      <p className="font-semibold">Total: {Math.round(itens.reduce((s, i) => s + i.kcal, 0))} kcal</p>
      <textarea name="preparo" rows={4} required placeholder="Modo de preparo, um passo por linha" className="campo" />
      <label className="cartao block text-blue-500">{foto ? 'Foto escolhida' : 'Adicionar foto (opcional)'}<input type="file" accept="image/*" className="hidden" onChange={async (e) => e.target.files[0] && setFoto(await reduzir(e.target.files[0], 700))} /></label>
      <button disabled={!itens.length} className="botao w-full disabled:opacity-40">Salvar receita</button>
    </form>
  )
}

export function Receitas() {
  const minhas = useLista('casal/dados/receitas')
  const compras = useLista('casal/dados/compras')
  const base = useLista('casal/dados/ingredientes')
  const [filtro, setFiltro] = useState('Todas')
  const [aberta, setAberta] = useState(null)
  const [nova, setNova] = useState(false)
  const [estado, setEstado] = useState('')
  const todas = [...minhas.itens.map((r) => ({ tipo: 'Lanche', preparo: '', propria: true, ...r })), ...RECEITAS].map((r) => {
    const ingredientes = r.ingredientes.map((i) => {
      const un = i.un || 'g'
      const b = base.itens.find((x) => x.nome === i.nome && x.un === un)
      return { ...i, un, kcal: b && i.g ? calc(b, i.g) : i.kcal }
    })
    return { ...r, ingredientes, porPorcao: Math.round(ingredientes.reduce((s, i) => s + i.kcal, 0) / r.porcoes) }
  })
  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['Todas', ...TIPOS].map((t) => (
          <button key={t} onClick={() => setFiltro(t)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${filtro === t ? `${CORES[t]?.[0] || 'bg-neutral-600'} text-white` : `bg-white/50 dark:bg-white/10 ${CORES[t]?.[1] || ''}`}`}>{t}</button>
        ))}
      </div>
      <button onClick={() => setNova(true)} className="botao">Nova receita</button>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {todas.filter((r) => filtro === 'Todas' || r.tipo === filtro).map((r) => (
          <button key={r.id} onClick={() => { setAberta(r); setEstado('') }} className={`cartao border-t-4 text-left hover:-translate-y-1 ${CORES[r.tipo]?.[2]}`}>
            {r.foto && <img src={r.foto} alt="" className="mb-2 h-28 w-full rounded-xl object-cover" />}
            <span className={`block text-xs font-semibold uppercase ${CORES[r.tipo]?.[1]}`}>{r.tipo}</span>
            <strong className="block leading-tight">{r.nome}</strong>
            <span className="text-sm opacity-60">{r.porPorcao} kcal</span>
          </button>
        ))}
      </div>
      {aberta && (
        <Folha fechar={() => setAberta(null)}>
          {aberta.foto && <img src={aberta.foto} alt="" className="clear-both h-48 w-full rounded-2xl object-cover" />}
          <h2 className="mt-2 text-2xl font-bold">{aberta.nome}</h2>
          <p className={CORES[aberta.tipo]?.[1]}>{aberta.tipo}: {aberta.porPorcao} kcal por porção ({aberta.porcoes})</p>
          <ul className="my-3 divide-y divide-current/10">
            {aberta.ingredientes.map((i, n) => <li key={n} className="flex justify-between py-1.5"><span>{i.g} {i.un} de {i.nome}</span><span className="opacity-60">{Math.round(i.kcal)} kcal</span></li>)}
          </ul>
          <h3 className="font-semibold">Modo de preparo</h3>
          <ol className="list-decimal space-y-1 pl-5">{aberta.preparo.split('\n').filter(Boolean).map((p, n) => <li key={n}>{p}</li>)}</ol>
          <button disabled={estado === 'enviado'} onClick={() => { aberta.ingredientes.forEach((i) => compras.add({ texto: `${i.nome} (${i.g} ${i.un})`, qtd: 1, feito: false })); setEstado('enviado') }} className="botao mt-5 w-full disabled:opacity-60">{estado === 'enviado' ? 'Adicionado às compras' : 'Adicionar às compras'}</button>
          {aberta.propria && <button onClick={() => { if (estado !== 'apagar') return setEstado('apagar'); minhas.del(aberta.id); setAberta(null) }} className="mt-3 w-full text-red-500">{estado === 'apagar' ? 'Toque de novo para apagar' : 'Apagar receita'}</button>}
        </Folha>
      )}
      {nova && <Folha fechar={() => setNova(false)}><Nova base={base.itens} salvar={(d) => { minhas.add(d); setNova(false) }} /></Folha>}
    </div>
  )
}

export function Ingredientes() {
  const base = useLista('casal/dados/ingredientes')
  const vazio = { nome: '', kcal: '', un: 'g' }
  const [f, setF] = useState(vazio)
  const [busca, setBusca] = useState('')
  const [apagar, setApagar] = useState('')
  const salvar = (e) => {
    e.preventDefault()
    const d = { nome: f.nome.trim(), kcal: +f.kcal, un: f.un }
    f.id ? base.set(f.id, d) : base.add(d)
    setF(vazio)
  }
  const carregar = () => Object.entries(INGREDIENTES).forEach(([nome, kcal]) => base.add(nome === 'Ovo' ? { nome, kcal: 70, un: 'un' } : { nome, kcal, un: 'g' }))
  return (
    <div className="space-y-3">
      <form onSubmit={salvar} className="cartao space-y-2">
        <input required value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="Ingrediente" className="campo" />
        <Seletor valor={f.un === 'un' ? 'Por unidade' : 'Por 100 g'} mudar={(v) => setF({ ...f, un: v === 'Por unidade' ? 'un' : 'g' })} opcoes={['Por 100 g', 'Por unidade']} />
        <input required type="number" min="0" step="any" value={f.kcal} onChange={(e) => setF({ ...f, kcal: e.target.value })} placeholder="kcal" className="campo" />
        <button className="botao w-full">{f.id ? 'Salvar alteração' : 'Adicionar'}</button>
      </form>
      {base.erro && <p role="alert" className="text-red-500">Erro: {base.erro}</p>}
      {!base.itens.length && <button onClick={carregar} className="botao w-full">Carregar ingredientes básicos</button>}
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar" className="campo" />
      <ul className="space-y-2">
        {base.itens.filter((i) => i.nome.toLowerCase().includes(busca.toLowerCase())).sort((a, b) => a.nome.localeCompare(b.nome)).map((i) => (
          <li key={i.id} className="cartao flex items-center gap-3">
            <span>{i.nome}<small className="block opacity-60">{i.kcal} kcal {i.un === 'un' ? 'por unidade' : 'por 100 g'}</small></span>
            <button onClick={() => setF(i)} className="ml-auto text-blue-500">Editar</button>
            <button onClick={() => (apagar === i.id ? base.del(i.id) : setApagar(i.id))} className="text-red-500">{apagar === i.id ? 'Confirmar' : 'Excluir'}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
