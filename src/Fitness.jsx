import { useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'
import { INGREDIENTES, RECEITAS, TIPOS } from './receitas'
import Seletor from './Seletor'
import Grupos from './Grupos'
import Numero from './Numero'
import { reduzir } from './utils/reduzir'

const CORES = { 'Café da manhã': '#f59e0b', 'Almoço': '#ef4444', 'Lanche': '#0ea5e9', 'Janta': '#8b5cf6', 'Sobremesa': '#ec4899' }
const MACROS = [['prot', 'Proteína', '#ef4444'], ['carb', 'Carbo', '#f59e0b'], ['gord', 'Gordura', '#8b5cf6']]
const ORDENS = ['Mais recentes', 'A–Z', 'Menos kcal', 'Mais kcal', 'Mais proteína']
const LIMITES = ['Qualquer kcal', 'Até 200 kcal', 'Até 350 kcal', 'Até 500 kcal', 'Até 700 kcal']
const DO_APP = 'Receitas do app'

const calc = (valor, un, q) => (valor * q) / (un === 'un' ? 1 : 100)
const limpo = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const rotulo = (i) => (i.marca ? `${i.nome} · ${i.marca}` : i.nome)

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

const Capa = ({ r, classe }) => r.foto
  ? <img src={r.foto} alt="" className={`object-cover ${classe}`} />
  : <span style={{ color: CORES[r.tipo], background: `${CORES[r.tipo]}1f` }} className={`grid place-items-center text-3xl font-bold ${classe}`}>{r.nome[0]}</span>

const Pessoa = ({ p, nome }) => (
  <span className="flex items-center gap-1.5 text-xs opacity-60">
    {p?.foto && <img src={p.foto} alt="" referrerPolicy="no-referrer" className="size-4 rounded-full object-cover" />}{nome}
  </span>
)

function Nova({ base, salvar, inicial, criar }) {
  const [tipo, setTipo] = useState(inicial?.tipo || TIPOS[0])
  const [sel, setSel] = useState('')
  const [q, setQ] = useState('')
  const [itens, setItens] = useState(inicial?.ingredientes || [])
  const [porc, setPorc] = useState(String(inicial?.porcoes || 1))
  const [ver, setVer] = useState(false)
  const [foto, setFoto] = useState(inicial?.foto || '')
  const [avulso, setAvulso] = useState({ kcal: '', un: 'g', guardar: true })
  const ing = base.find((i) => rotulo(i) === sel) || base.find((i) => i.nome === sel)
  const nomeNovo = !ing && sel.trim()
  const un = ing?.un || avulso.un
  const podeIncluir = +q > 0 && (ing || (nomeNovo && avulso.kcal !== '' && +avulso.kcal >= 0))
  const incluir = () => {
    if (!podeIncluir) return
    const item = ing || { nome: sel.trim(), kcal: +avulso.kcal, un }
    if (!ing && avulso.guardar) criar({ nome: item.nome, kcal: item.kcal, un })
    setItens([...itens, { nome: item.nome, ...(item.marca && { marca: item.marca }), g: +q, un, kcal: calc(item.kcal, un, +q) }])
    setQ(''); setSel(''); setVer(false); setAvulso({ kcal: '', un: 'g', guardar: true })
  }
  const enviar = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    salvar({ nome: d.nome, preparo: d.preparo, tipo, foto, porcoes: +porc || 1, ingredientes: itens })
  }
  return (
    <form onSubmit={enviar} className="clear-both space-y-3 pt-3">
      <input name="nome" defaultValue={inicial?.nome} required placeholder="Nome da receita" className="campo" />
      <Seletor valor={tipo} mudar={setTipo} opcoes={TIPOS} />
      <div className="text-sm">Porções<Numero rotulo="Porções" valor={porc} mudar={setPorc} /></div>
      <input value={sel} onChange={(e) => { setSel(e.target.value); setVer(true) }} onFocus={() => setVer(true)} placeholder="Digite o ingrediente" aria-label="Ingrediente" className="campo" />
      {ver && base.some((i) => limpo(rotulo(i)).includes(limpo(sel))) && (
        <ul role="listbox" className="max-h-44 overflow-y-auto rounded-xl bg-black/5 p-1 dark:bg-white/10">
          {base.filter((i) => limpo(rotulo(i)).includes(limpo(sel))).sort((a, b) => a.nome.localeCompare(b.nome)).map((i) => (
            <li key={i.id}><button type="button" onClick={() => { setSel(rotulo(i)); setVer(false) }} className="flex w-full justify-between rounded-lg px-3 py-1.5 hover:bg-blue-500 hover:text-white"><span>{rotulo(i)}</span><small>{i.kcal} kcal</small></button></li>
          ))}
        </ul>
      )}
      {nomeNovo && (
        <div className="cartao space-y-2">
          <p className="text-sm"><b>“{nomeNovo}”</b> não está na lista. Informe os dados para incluir.</p>
          <div className="flex rounded-lg bg-black/5 p-0.5 dark:bg-white/10">
            {[['g', 'Em gramas'], ['un', 'Por unidade']].map(([v, t]) => <button type="button" key={v} aria-pressed={avulso.un === v} onClick={() => setAvulso({ ...avulso, un: v })} className={`flex-1 rounded-md py-1 text-sm ${avulso.un === v ? 'bg-white shadow dark:bg-white/20' : 'opacity-60'}`}>{t}</button>)}
          </div>
          <input type="number" min="0" step="any" value={avulso.kcal} onChange={(e) => setAvulso({ ...avulso, kcal: e.target.value })} placeholder={un === 'un' ? 'kcal por unidade' : 'kcal por 100 g'} aria-label="Calorias" className="campo" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={avulso.guardar} onChange={(e) => setAvulso({ ...avulso, guardar: e.target.checked })} className="size-4" />Salvar também em Ingredientes</label>
        </div>
      )}
      <div className="flex gap-2">
        <Numero valor={q} mudar={setQ} passo={un === 'un' ? 1 : 10} rotulo={un === 'un' ? 'Unidades' : 'Gramas'} />
        <button type="button" disabled={!podeIncluir} onClick={incluir} className="botao disabled:opacity-40">Incluir</button>
      </div>
      {itens.map((i, n) => (
        <p key={n} className="flex justify-between text-sm">{i.g} {i.un} de {rotulo(i)}
          <button type="button" onClick={() => setItens(itens.filter((_, x) => x !== n))} className="text-red-500">Remover</button>
        </p>
      ))}
      <textarea name="preparo" defaultValue={inicial?.preparo} rows={4} required placeholder="Modo de preparo, um passo por linha" className="campo" />
      <label className="block text-blue-500">{foto ? 'Foto escolhida' : 'Adicionar foto (opcional)'}<input type="file" accept="image/*" className="hidden" onChange={async (e) => e.target.files[0] && setFoto(await reduzir(e.target.files[0], 700))} /></label>
      <button disabled={!itens.length} className="botao w-full disabled:opacity-40">Salvar receita</button>
    </form>
  )
}

export function Receitas() {
  const minhas = useLista('casal/dados/receitas')
  const compras = useLista('casal/dados/compras')
  const base = useLista('casal/dados/ingredientes')
  const perfis = useLista('casal/dados/perfis')
  const [filtro, setFiltro] = useState('Todas')
  const [busca, setBusca] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [quem, setQuem] = useState('Qualquer pessoa')
  const [ordem, setOrdem] = useState(ORDENS[0])
  const [limite, setLimite] = useState(LIMITES[0])
  const [aberta, setAberta] = useState(null)
  const [nova, setNova] = useState(false)
  const [estado, setEstado] = useState('')

  const perfil = (r) => perfis.itens.find((p) => p.id === r.autorId)
  const autor = (r) => (r.propria ? perfil(r)?.nome || r.autor || 'Sem autor' : DO_APP)
  const todas = [...minhas.itens.map((r) => ({ tipo: 'Lanche', preparo: '', propria: true, ...r })), ...RECEITAS.filter((r) => !minhas.itens.some((m) => m.id === r.id))].map((r) => {
    const soma = { kcal: 0, prot: 0, carb: 0, gord: 0 }
    let comMacros = 0
    const ingredientes = r.ingredientes.map((i) => {
      const un = i.un || 'g'
      const iguais = base.itens.filter((x) => x.nome === i.nome && x.un === un)
      const b = iguais.find((x) => (x.marca || '') === (i.marca || '')) || (iguais.length === 1 ? iguais[0] : undefined)
      const kcal = b && i.g ? calc(b.kcal, un, i.g) : i.kcal
      soma.kcal += kcal
      if (b && b.prot != null) {
        comMacros++
        MACROS.forEach(([m]) => { soma[m] += calc(+b[m] || 0, un, i.g) })
      }
      return { ...i, un, kcal }
    })
    const porcao = Object.fromEntries(Object.entries(soma).map(([k, v]) => [k, Math.round(v / r.porcoes)]))
    return { ...r, ingredientes, ...porcao, comMacros, parcial: comMacros < ingredientes.length }
  })
  const maximo = +limite.replace(/\D/g, '') || Infinity
  const visiveis = todas
    .filter((r) => (filtro === 'Todas' || r.tipo === filtro) && (quem === 'Qualquer pessoa' || autor(r) === quem) && r.kcal <= maximo
      && limpo([r.nome, ...r.ingredientes.map((i) => i.nome)].join(' ')).includes(limpo(busca)))
    .sort([
      (a, b) => (b.criado?.seconds || 0) - (a.criado?.seconds || 0),
      (a, b) => a.nome.localeCompare(b.nome),
      (a, b) => a.kcal - b.kcal,
      (a, b) => b.kcal - a.kcal,
      (a, b) => b.prot - a.prot,
    ][ORDENS.indexOf(ordem)])
  const ativos = [quem !== 'Qualquer pessoa', ordem !== ORDENS[0], limite !== LIMITES[0]].filter(Boolean).length

  const salvar = (d) => {
    if (nova.id) minhas.salvar(nova.id, d)
    else minhas.add({ ...d, autorId: auth.currentUser.uid, autor: auth.currentUser.displayName?.split(' ')[0] || '' })
    setNova(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar receita ou ingrediente" aria-label="Buscar" className="campo rounded-full!" />
        <button aria-expanded={mostrar} onClick={() => setMostrar(!mostrar)} className={`cartao shrink-0 rounded-full! py-1.5! text-sm ${ativos ? 'font-bold text-blue-500' : ''}`}>Filtros{ativos ? ` (${ativos})` : ''}</button>
        <button aria-label="Nova receita" onClick={() => setNova(true)} className="botao shrink-0 rounded-full! text-xl">+</button>
      </div>
      <div className="flex gap-5 overflow-x-auto border-b border-current/10">
        {['Todas', ...TIPOS].map((t) => (
          <button key={t} onClick={() => setFiltro(t)} style={filtro === t ? { borderColor: CORES[t] || '#007aff' } : undefined} className={`shrink-0 border-b-2 pb-2 text-sm ${filtro === t ? 'font-semibold' : 'border-transparent opacity-50'}`}>{t}</button>
        ))}
      </div>
      {mostrar && (
        <div className="grid gap-2 sm:grid-cols-3">
          <Seletor valor={quem} mudar={setQuem} opcoes={['Qualquer pessoa', ...new Set(todas.map(autor))]} />
          <Seletor valor={ordem} mudar={setOrdem} opcoes={ORDENS} />
          <Seletor valor={limite} mudar={setLimite} opcoes={LIMITES} />
          {!!ativos && <button onClick={() => { setQuem('Qualquer pessoa'); setOrdem(ORDENS[0]); setLimite(LIMITES[0]) }} className="text-left text-sm text-blue-500">Limpar filtros</button>}
        </div>
      )}
      <p className="text-xs opacity-50">{visiveis.length} {visiveis.length === 1 ? 'receita' : 'receitas'}</p>
      <div className="grid gap-3 lg:grid-cols-2">
        {visiveis.map((r) => (
          <button key={r.id} onClick={() => { setAberta(r.id); setEstado('') }} className="cartao flex items-center gap-4 p-3! text-left">
            <Capa r={r} classe="size-24 shrink-0 rounded-2xl" />
            <span className="min-w-0 flex-1 space-y-1">
              <small style={{ color: CORES[r.tipo] }} className="block font-semibold">{r.tipo}</small>
              <b className="block truncate text-base">{r.nome}</b>
              <span className="block text-sm opacity-70">{r.kcal} kcal{!!r.comMacros && ` · ${r.prot} g proteína`}</span>
              <Pessoa p={perfil(r)} nome={autor(r)} />
            </span>
          </button>
        ))}
      </div>

      {todas.filter((r) => r.id === aberta).map((r) => (
        <Folha key={r.id} fechar={() => setAberta(null)}>
          <Capa r={r} classe="clear-both h-44 w-full rounded-2xl" />
          <h2 className="mt-3 text-2xl font-bold">{r.nome}</h2>
          <Pessoa p={perfil(r)} nome={r.propria ? `Adicionada por ${autor(r)}` : DO_APP} />
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            {[['kcal', 'Calorias', CORES[r.tipo]], ...MACROS].map(([k, t, cor]) => (
              <span key={k} className="rounded-2xl bg-black/5 py-2 dark:bg-white/10">
                <b style={{ color: cor }} className="block text-lg">{k !== 'kcal' && !r.comMacros ? '–' : r[k]}{k !== 'kcal' && !!r.comMacros && 'g'}</b>
                <small className="opacity-60">{t}</small>
              </span>
            ))}
          </div>
          <p className="mt-1 text-xs opacity-50">Por porção ({r.porcoes} no total){!!r.comMacros && r.parcial && '. Macros parciais: há ingredientes sem esse dado.'}</p>
          <h3 className="mt-4 font-semibold">Ingredientes</h3>
          <ul className="divide-y divide-current/10">
            {r.ingredientes.map((i, n) => <li key={n} className="flex justify-between py-2"><span>{i.g} {i.un} de {i.nome}{i.marca && <small className="ml-1.5 opacity-50">{i.marca}</small>}</span><span className="opacity-60">{Math.round(i.kcal)} kcal</span></li>)}
          </ul>
          <h3 className="mt-4 mb-2 font-semibold">Modo de preparo</h3>
          <ol className="space-y-2">{r.preparo.split('\n').filter(Boolean).map((p, n) => <li key={n} className="flex gap-3"><b style={{ background: CORES[r.tipo] }} className="grid size-6 shrink-0 place-items-center rounded-full text-xs text-white">{n + 1}</b><span>{p}</span></li>)}</ol>
          {estado === 'escolher' ? (
            <div className="mt-5 space-y-2">
              <b>Em qual lista?</b>
              <Grupos escolher={(lista) => { r.ingredientes.forEach((i) => compras.add({ texto: `${rotulo(i)} (${i.g} ${i.un})`, qtd: 1, feito: false, lista })); setEstado('enviado') }} />
            </div>
          ) : (
            <button disabled={estado === 'enviado'} onClick={() => setEstado('escolher')} className="botao mt-5 w-full disabled:opacity-60">{estado === 'enviado' ? 'Adicionado às compras' : 'Adicionar às compras'}</button>
          )}
          <button onClick={() => { setNova(r); setAberta(null) }} className="mt-3 w-full text-blue-500">Editar receita</button>
          {r.propria && <button onClick={() => { if (estado !== 'apagar') return setEstado('apagar'); minhas.del(r.id); setAberta(null) }} className="mt-3 w-full text-red-500">{estado === 'apagar' ? 'Toque de novo para apagar' : 'Apagar receita'}</button>}
        </Folha>
      ))}
      {nova && <Folha fechar={() => setNova(false)}><Nova base={base.itens} criar={base.add} inicial={nova.id ? nova : undefined} salvar={salvar} /></Folha>}
    </div>
  )
}

// busca no Open Food Facts (limite de 10 buscas por minuto, por isso só ao tocar em Buscar)
async function buscarAlimentos(termo) {
  const r = await fetch(`https://br.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(termo)}&search_simple=1&action=process&json=1&page_size=20&fields=code,product_name,brands,nutriments`)
  if (!r.ok) throw new Error(r.status)
  const { products = [] } = await r.json()
  const n = (v) => Math.round((+v || 0) * 10) / 10
  return products.filter((p) => p.product_name && p.nutriments?.['energy-kcal_100g'] != null).map((p) => ({
    id: p.code, nome: p.product_name, marca: p.brands?.split(',')[0] || '', un: 'g',
    kcal: Math.round(p.nutriments['energy-kcal_100g']), prot: n(p.nutriments.proteins_100g), carb: n(p.nutriments.carbohydrates_100g), gord: n(p.nutriments.fat_100g),
  }))
}

export function Ingredientes() {
  const base = useLista('casal/dados/ingredientes')
  const vazio = { nome: '', marca: '', kcal: '', prot: '', carb: '', gord: '', un: 'g' }
  const [f, setF] = useState(null)
  const [busca, setBusca] = useState('')
  const [apagar, setApagar] = useState(false)
  const [termo, setTermo] = useState('')
  const [achados, setAchados] = useState(null)
  const [status, setStatus] = useState('')
  const abrir = (item) => { setApagar(false); setTermo(''); setAchados(null); setStatus(''); setF({ ...vazio, ...item }) }
  const procurar = async () => {
    if (!termo.trim()) return
    setStatus('Buscando…')
    try {
      const lista = await buscarAlimentos(termo)
      setAchados(lista)
      setStatus(lista.length ? '' : 'Nada encontrado. Preencha à mão.')
    } catch {
      setStatus('A busca falhou. Espere um minuto ou preencha à mão.')
    }
  }
  const salvar = (e) => {
    e.preventDefault()
    const num = (v) => (v === '' || v == null ? null : +v)
    const d = { nome: f.nome.trim(), marca: (f.marca || '').trim(), kcal: +f.kcal, prot: num(f.prot), carb: num(f.carb), gord: num(f.gord), un: f.un }
    if (f.id) base.set(f.id, d)
    else base.add(d)
    setF(null)
  }
  const carregar = () => Object.entries(INGREDIENTES).forEach(([nome, kcal]) => base.add(nome === 'Ovo' ? { nome, kcal: 70, un: 'un' } : { nome, kcal, un: 'g' }))
  const filtrados = base.itens.filter((i) => limpo(rotulo(i)).includes(limpo(busca))).sort((a, b) => rotulo(a).localeCompare(rotulo(b)))
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar entre ${base.itens.length} ingredientes`} aria-label="Buscar ingrediente" className="campo rounded-full!" />
        <button onClick={() => abrir({})} className="botao shrink-0 rounded-full!">+ Novo</button>
      </div>
      {base.erro && <p role="alert" className="text-red-500">Erro: {base.erro}</p>}
      {!base.itens.length && <button onClick={carregar} className="cartao w-full text-blue-500">Carregar ingredientes básicos</button>}
      <ul className="grid gap-2 sm:grid-cols-2">
        {filtrados.map((i) => (
          <li key={i.id}>
            <button onClick={() => abrir(i)} className="cartao w-full space-y-1 text-left">
              <span className="flex items-baseline justify-between gap-2"><b className="truncate">{i.nome}</b><span className="shrink-0 font-semibold">{i.kcal} <small className="font-normal opacity-50">kcal</small></span></span>
              <small className="block truncate opacity-50">{i.marca && `${i.marca} · `}{i.un === 'un' ? 'por unidade' : 'por 100 g'}</small>
              <span className="flex gap-3 text-xs">{MACROS.map(([m, t, cor]) => <span key={m} className="flex items-center gap-1"><i style={{ background: cor }} className="size-1.5 rounded-full" />{t[0]} {i[m] ?? '–'}</span>)}</span>
            </button>
          </li>
        ))}
      </ul>
      {f && (
        <Folha fechar={() => setF(null)}>
          <div className="clear-both space-y-3 pt-3">
            <h2 className="text-xl font-bold">{f.id ? 'Editar ingrediente' : 'Novo ingrediente'}</h2>
            <form onSubmit={(e) => { e.preventDefault(); procurar() }} className="flex gap-2">
              <input value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Buscar na internet" aria-label="Buscar na internet" className="campo" />
              <button className="botao shrink-0">Buscar</button>
            </form>
            {status && <p role="status" className="text-sm opacity-60">{status}</p>}
            {!!achados?.length && (
              <ul className="max-h-48 overflow-y-auto rounded-xl bg-black/5 p-1 dark:bg-white/10">
                {achados.map((p) => (
                  <li key={p.id}><button type="button" onClick={() => { setF({ ...p, id: f.id }); setAchados(null) }} className="flex w-full justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-sm hover:bg-blue-500 hover:text-white"><span className="truncate">{rotulo(p)}</span><span className="shrink-0">{p.kcal} kcal</span></button></li>
                ))}
              </ul>
            )}
            <form onSubmit={salvar} className="space-y-3">
              <input required value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="Nome" aria-label="Nome" className="campo" />
              <input value={f.marca || ''} onChange={(e) => setF({ ...f, marca: e.target.value })} placeholder="Marca (opcional)" aria-label="Marca" className="campo" />
              <Seletor valor={f.un === 'un' ? 'Por unidade' : 'Por 100 g'} mudar={(v) => setF({ ...f, un: v === 'Por unidade' ? 'un' : 'g' })} opcoes={['Por 100 g', 'Por unidade']} />
              <div className="grid grid-cols-4 gap-2">
                {[['kcal', 'kcal'], ...MACROS].map(([k, t]) => <label key={k} className="text-xs">{t}<input required={k === 'kcal'} type="number" min="0" step="any" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="campo" /></label>)}
              </div>
              <button className="botao w-full">Salvar</button>
            </form>
            {f.id && <button onClick={() => { if (!apagar) return setApagar(true); base.del(f.id); setF(null) }} className="w-full text-red-500">{apagar ? 'Toque de novo para excluir' : 'Excluir ingrediente'}</button>}
            <p className="text-xs opacity-50">Busca: <a href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline">Open Food Facts</a></p>
          </div>
        </Folha>
      )}
    </div>
  )
}
