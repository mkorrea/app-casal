import { useState } from 'react'
import { useLista } from './data'
import { INGREDIENTES, RECEITAS, TIPOS } from './receitas'

import Seletor from './Seletor'
import Grupos from './Grupos'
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

const rotulo = (i) => (i.marca ? `${i.nome} · ${i.marca}` : i.nome)

function Anel({ kcal, cor }) {
  return (
    <span className={`relative grid size-16 shrink-0 place-items-center ${cor}`}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        <circle cx="18" cy="18" r="15.9" className="opacity-15" />
        <circle cx="18" cy="18" r="15.9" pathLength="100" strokeDasharray={`${Math.min(100, kcal / 8)} 100`} />
      </svg>
      <span className="text-center text-sm leading-none font-bold">{kcal}<small className="block text-[9px] font-normal opacity-60">kcal</small></span>
    </span>
  )
}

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

function Nova({ base, salvar, inicial }) {
  const [tipo, setTipo] = useState(inicial?.tipo || TIPOS[0])
  const [sel, setSel] = useState('')
  const [q, setQ] = useState('')
  const [itens, setItens] = useState(inicial?.ingredientes || [])
  const [porc, setPorc] = useState(String(inicial?.porcoes || 1))
  const [ver, setVer] = useState(false)
  const [foto, setFoto] = useState(inicial?.foto || '')
  const ing = base.find((i) => rotulo(i) === sel) || base.find((i) => i.nome === sel)
  const incluir = () => {
    if (!ing || !(+q > 0)) return
    setItens([...itens, { nome: ing.nome, ...(ing.marca && { marca: ing.marca }), g: +q, un: ing.un, kcal: calc(ing, +q) }])
    setQ('')
  }
  const enviar = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    salvar({ ...d, tipo, foto, porcoes: +d.porcoes || 1, ingredientes: itens })
  }
  return (
    <form onSubmit={enviar} className="clear-both space-y-3 pt-3">
      <input name="nome" defaultValue={inicial?.nome} required placeholder="Nome da receita" className="campo" />
      <Seletor valor={tipo} mudar={setTipo} opcoes={TIPOS} />
      <div className="text-sm">Porções<Numero name="porcoes" rotulo="Porções" valor={porc} mudar={setPorc} /></div>
      {!base.length && <p className="text-sm">Cadastre primeiro na aba Ingredientes.</p>}
      <input value={sel} onChange={(e) => { setSel(e.target.value); setVer(true) }} onFocus={() => setVer(true)} placeholder="Digite o ingrediente" aria-label="Ingrediente" className="campo" />
      {ver && (
        <ul role="listbox" className="max-h-44 overflow-y-auto rounded-xl bg-black/5 p-1 dark:bg-white/10">
          {base.filter((i) => limpo(rotulo(i)).includes(limpo(sel))).sort((a, b) => a.nome.localeCompare(b.nome)).map((i) => (
            <li key={i.id}><button type="button" onClick={() => { setSel(rotulo(i)); setVer(false) }} className="flex w-full justify-between rounded-lg px-3 py-1.5 hover:bg-blue-500 hover:text-white"><span>{rotulo(i)}</span><small>{i.kcal} kcal</small></button></li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Numero valor={q} mudar={setQ} passo={ing?.un === 'un' ? 1 : 10} rotulo={ing?.un === 'un' ? 'Unidades' : 'Gramas'} />
        <button type="button" onClick={incluir} className="botao">Incluir</button>
      </div>
      {itens.map((i, n) => (
        <p key={n} className="flex justify-between text-sm">{i.g} {i.un} de {rotulo(i)}: {Math.round(i.kcal)} kcal
          <button type="button" onClick={() => setItens(itens.filter((_, x) => x !== n))} className="text-red-500">Remover</button>
        </p>
      ))}
      <p className="font-semibold">Total: {Math.round(itens.reduce((s, i) => s + i.kcal, 0))} kcal</p>
      <textarea name="preparo" defaultValue={inicial?.preparo} rows={4} required placeholder="Modo de preparo, um passo por linha" className="campo" />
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
  const todas = [...minhas.itens.map((r) => ({ tipo: 'Lanche', preparo: '', propria: true, ...r })), ...RECEITAS.filter((r) => !minhas.itens.some((m) => m.id === r.id))].map((r) => {
    const ingredientes = r.ingredientes.map((i) => {
      const un = i.un || 'g'
      const iguais = base.itens.filter((x) => x.nome === i.nome && x.un === un)
      const b = iguais.find((x) => (x.marca || '') === (i.marca || '')) || (iguais.length === 1 ? iguais[0] : undefined)
      return { ...i, un, kcal: b && i.g ? calc(b, i.g) : i.kcal }
    })
    return { ...r, ingredientes, porPorcao: Math.round(ingredientes.reduce((s, i) => s + i.kcal, 0) / r.porcoes) }
  })
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <p className="text-sm opacity-60">{todas.length} receitas para vocês</p>
        <button onClick={() => setNova(true)} className="botao !rounded-full">+ Receita</button>
      </div>
      <div className="flex gap-1 overflow-x-auto rounded-full bg-black/5 p-1 dark:bg-white/10">
        {['Todas', ...TIPOS].map((t) => (
          <button key={t} onClick={() => setFiltro(t)} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${filtro === t ? 'bg-white font-semibold shadow dark:bg-white/20' : 'opacity-60'}`}>
            {t !== 'Todas' && <span className={`size-2 rounded-full ${CORES[t]?.[0]}`} />}{t}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {todas.filter((r) => filtro === 'Todas' || r.tipo === filtro).map((r) => (
          <button key={r.id} onClick={() => { setAberta(r); setEstado('') }} className="cartao overflow-hidden !rounded-3xl !p-0 text-left hover:-translate-y-1 hover:shadow-xl">
            {r.foto && <img src={r.foto} alt="" className="h-32 w-full object-cover" />}
            <span className="flex items-center gap-3 p-4">
              <span className="min-w-0 flex-1">
                <small className={`block font-semibold ${CORES[r.tipo]?.[1]}`}>{r.tipo}</small>
                <strong className="block text-lg leading-tight">{r.nome}</strong>
                <small className="opacity-50">{r.ingredientes.length} ingredientes · {r.porcoes} {r.porcoes > 1 ? 'porções' : 'porção'}</small>
              </span>
              <Anel kcal={r.porPorcao} cor={CORES[r.tipo]?.[1]} />
            </span>
          </button>
        ))}
      </div>
      {aberta && (
        <Folha fechar={() => setAberta(null)}>
          {aberta.foto && <img src={aberta.foto} alt="" className="clear-both h-48 w-full rounded-2xl object-cover" />}
          <h2 className="mt-2 text-2xl font-bold">{aberta.nome}</h2>
          <p className={CORES[aberta.tipo]?.[1]}>{aberta.tipo}: {aberta.porPorcao} kcal por porção ({aberta.porcoes})</p>
          <ul className="my-3 divide-y divide-current/10">
            {aberta.ingredientes.map((i, n) => <li key={n} className="flex justify-between py-1.5"><span>{i.g} {i.un} de {i.nome}{i.marca && <small className="ml-1.5 opacity-50">{i.marca}</small>}</span><span className="opacity-60">{Math.round(i.kcal)} kcal</span></li>)}
          </ul>
          <h3 className="font-semibold">Modo de preparo</h3>
          <ol className="list-decimal space-y-1 pl-5">{aberta.preparo.split('\n').filter(Boolean).map((p, n) => <li key={n}>{p}</li>)}</ol>
          {estado === 'escolher' ? (
            <div className="mt-5 space-y-2">
              <b>Em qual lista?</b>
              <Grupos escolher={(lista) => { aberta.ingredientes.forEach((i) => compras.add({ texto: `${rotulo(i)} (${i.g} ${i.un})`, qtd: 1, feito: false, lista })); setEstado('enviado') }} />
            </div>
          ) : (
            <button disabled={estado === 'enviado'} onClick={() => setEstado('escolher')} className="botao mt-5 w-full disabled:opacity-60">{estado === 'enviado' ? 'Adicionado às compras' : 'Adicionar às compras'}</button>
          )}
          <button onClick={() => { setNova(aberta); setAberta(null) }} className="mt-3 w-full text-blue-500">Editar receita</button>
          {aberta.propria && <button onClick={() => { if (estado !== 'apagar') return setEstado('apagar'); minhas.del(aberta.id); setAberta(null) }} className="mt-3 w-full text-red-500">{estado === 'apagar' ? 'Toque de novo para apagar' : 'Apagar receita'}</button>}
        </Folha>
      )}
      {nova && <Folha fechar={() => setNova(false)}><Nova base={base.itens} inicial={nova.id ? nova : undefined} salvar={(d) => { if (nova.id) minhas.salvar(nova.id, d); else minhas.add(d); setNova(false) }} /></Folha>}
    </div>
  )
}

export function Ingredientes() {
  const base = useLista('casal/dados/ingredientes')
  const vazio = { nome: '', marca: '', kcal: '', un: 'g' }
  const [f, setF] = useState(vazio)
  const [busca, setBusca] = useState('')
  const [apagar, setApagar] = useState('')
  const salvar = (e) => {
    e.preventDefault()
    const d = { nome: f.nome.trim(), marca: (f.marca || '').trim(), kcal: +f.kcal, un: f.un }
    f.id ? base.set(f.id, d) : base.add(d)
    setF(vazio)
  }
  const carregar = () => Object.entries(INGREDIENTES).forEach(([nome, kcal]) => base.add(nome === 'Ovo' ? { nome, kcal: 70, un: 'un' } : { nome, kcal, un: 'g' }))
  const filtrados = base.itens.filter((i) => limpo(rotulo(i)).includes(limpo(busca))).sort((a, b) => rotulo(a).localeCompare(rotulo(b)))
  const letras = Object.groupBy(filtrados, (i) => i.nome[0].toUpperCase())
  const abrir = (item) => { setApagar(''); setF(item) }
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar entre ${base.itens.length} ingredientes`} aria-label="Buscar ingrediente" className="campo !rounded-full" />
        <button onClick={() => abrir({ ...vazio, novo: true })} className="botao shrink-0 !rounded-full">+ Novo</button>
      </div>
      {base.erro && <p role="alert" className="text-red-500">Erro: {base.erro}</p>}
      {!base.itens.length && <button onClick={carregar} className="cartao w-full text-blue-500">Carregar ingredientes básicos</button>}
      {Object.entries(letras).map(([letra, itens]) => (
        <section key={letra}>
          <h3 className="mb-1 px-4 text-xs font-semibold opacity-50">{letra}</h3>
          <ul className="cartao divide-y divide-current/10 overflow-hidden !p-0">
            {itens.map((i) => (
              <li key={i.id}>
                <button onClick={() => abrir(i)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-blue-500/10">
                  <span className="min-w-0 flex-1">{i.nome}<small className="block opacity-50">{i.marca && `${i.marca} · `}{i.un === 'un' ? 'por unidade' : 'por 100 g'}</small></span>
                  <b className="text-lg">{i.kcal}<small className="ml-1 text-xs font-normal opacity-50">kcal</small></b>
                  <span className="opacity-30">›</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {(f.id || f.novo) && (
        <Folha fechar={() => setF(vazio)}>
          <form onSubmit={salvar} className="clear-both space-y-3 pt-3">
            <h2 className="text-xl font-bold">{f.id ? 'Editar ingrediente' : 'Novo ingrediente'}</h2>
            <input required value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="Nome" aria-label="Nome" className="campo" />
            <input value={f.marca || ''} onChange={(e) => setF({ ...f, marca: e.target.value })} placeholder="Marca (opcional)" aria-label="Marca" className="campo" />
            <Seletor valor={f.un === 'un' ? 'Por unidade' : 'Por 100 g'} mudar={(v) => setF({ ...f, un: v === 'Por unidade' ? 'un' : 'g' })} opcoes={['Por 100 g', 'Por unidade']} />
            <Numero rotulo="kcal" passo={5} valor={f.kcal} mudar={(v) => setF({ ...f, kcal: v })} />
            <button disabled={f.kcal === ''} className="botao w-full disabled:opacity-40">Salvar</button>
            {f.id && <button type="button" onClick={() => { if (apagar !== f.id) return setApagar(f.id); base.del(f.id); setF(vazio) }} className="w-full text-red-500">{apagar === f.id ? 'Toque de novo para excluir' : 'Excluir ingrediente'}</button>}
          </form>
        </Folha>
      )}
    </div>
  )
}