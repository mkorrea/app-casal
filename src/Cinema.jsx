import { useRef, useState } from 'react'
import { useLista } from './data'
import { Folha } from './Fitness'
import Numero from './Numero'
import Seletor from './Seletor'

const PESSOAS = ['Math', 'Emi']
const TIPOS = ['Filme', 'Série', 'Anime']
const STATUS = { 'Quero assistir': 'bg-sky-500', Assistindo: 'bg-orange-500', Assistido: 'bg-green-500', 'Aguardando temporada': 'bg-pink-500', Desistimos: 'bg-gray-500' }
const GENEROS = ['Ação', 'Aventura', 'Animação', 'Comédia', 'Drama', 'Fantasia', 'Ficção científica', 'Romance', 'Suspense', 'Terror', 'Documentário']
const PLATAFORMAS = { Netflix: 'netflix.com', 'Prime Video': 'primevideo.com', 'Disney+': 'disneyplus.com', 'HBO Max': 'hbomax.com', Crunchyroll: 'crunchyroll.com', Globoplay: 'globoplay.globo.com', 'Apple TV': 'tv.apple.com', 'Paramount+': 'paramountplus.com', YouTube: 'youtube.com', Cinema: '' }

// título|tipo|gêneros|status|nota 1|nota 2|plataformas|data
const NOTION = `Interestelar|Filme|Ficção científica,Drama|Assistido|4.5|4.75|Prime Video
Questão de Tempo|Filme|Romance|Assistido|5|5|Prime Video
Trem Bala|Filme|Ação,Comédia,Suspense|Assistido|4.2|4.2|Prime Video
Gato de Botas|Filme|Animação|Assistido|4.5|5|Cinema
Homem-Aranha: Um Novo Dia|Filme|Ficção científica,Aventura|Assistido|4.5|4.5|Cinema
Homem Formiga|Filme|Ficção científica,Aventura|Assistido|2.3|2.3|Cinema
O Grande Mauricinho|Filme|Animação|Assistido|3|3|Cinema
The Office|Série|Comédia|Assistido|5|5|Prime Video
Spy X Family|Anime|Comédia,Aventura|Aguardando temporada|4.2|4.3|Crunchyroll,HBO Max
Invencível|Anime|Ação|Aguardando temporada|4.5|4.5|Prime Video
Sonic|Filme|Animação|Assistido|4.3|4|Cinema
O mapa das pequenas coisas|Filme|Romance|Assistido|4.1|4|Prime Video
A Hipótese do Amor|Filme|Romance|Assistido|2.3|2.5|Prime Video
Correndo para o Natal|Filme|Romance,Comédia|Assistido|3.85|4|Prime Video|2026-06-12
Thor: Amor & Trovão|Filme|Fantasia,Aventura,Ficção científica|Assistido|2.3|2.8|Disney+
Diabo veste Prada|Filme|Drama|Assistido|3.7|3.5|Cinema`.split('\n')

const CHAVE = import.meta.env.VITE_TMDB_KEY
async function buscarCapa(titulo, tipo) {
  try {
    const r = await fetch(`https://api.themoviedb.org/3/search/${tipo === 'Filme' ? 'movie' : 'tv'}?api_key=${CHAVE}&language=pt-BR&query=${encodeURIComponent(titulo)}`)
    const { results = [] } = await r.json()
    const p = results.find((x) => x.poster_path)?.poster_path
    return p ? `https://image.tmdb.org/t/p/w342${p}` : ''
  } catch { return '' }
}

const TIPO = { Filme: ['🎬', 'bg-blue-500', 'border-blue-500', 'from-blue-500 to-indigo-900'], 'Série': ['📺', 'bg-purple-500', 'border-purple-500', 'from-purple-500 to-fuchsia-900'], Anime: ['✨', 'bg-rose-500', 'border-rose-500', 'from-rose-500 to-orange-800'] }
const Selo = ({ tipo }) => <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold text-white uppercase ${TIPO[tipo]?.[1]}`}>{tipo}</span>

const FORMA = 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2l-6.1 3.4 1.4-6.8-5.1-4.7 6.9-.8Z'
const Estrela = () => <svg viewBox="2 2 20 19" className="size-3.5 shrink-0 fill-current"><path d={FORMA} /></svg>
const Estrelas = ({ valor }) => (
  <span role="img" aria-label={`${valor || 0} de 5`} className="flex gap-0.5 text-amber-500">
    {[0, 1, 2, 3, 4].map((i) => (
      <span key={i} className="relative flex size-3.5">
        <span className="opacity-20"><Estrela /></span>
        <span className="absolute top-0 left-0 flex overflow-hidden" style={{ width: `${Math.min(1, Math.max(0, (valor || 0) - i)) * 100}%` }}><Estrela /></span>
      </span>
    ))}
  </span>
)
const Status = ({ s, t }) => <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] text-white ${STATUS[s]}`}>{s === 'Aguardando temporada' && t ? `Aguardando ${t}ª temporada` : s}</span>
const Notas = ({ f }) => (
  <span className="block space-y-1">
    {(f.meu ? ['Eu'] : PESSOAS).map((p, i) => {
      const n = [f.n1, f.n2][i]
      return <span key={p} className="flex items-center gap-2 text-xs"><span className="w-8 opacity-60">{p}</span><Estrelas valor={n} /><b>{tem(n) ? br(n) : '–'}</b></span>
    })}
  </span>
)
const Capa = ({ f, className }) => f.capa
  ? <img src={f.capa} alt="" loading="lazy" className={`object-cover ${className}`} />
  : <span className={`grid place-items-center bg-linear-to-br text-3xl ${TIPO[f.tipo]?.[3]} ${className}`}>{f.titulo?.[0]}</span>

const VAZIO = { st: 'Todos os status', pl: 'Todas as plataformas', ge: 'Todos os gêneros', an: 'Qualquer ano', m1: `${PESSOAS[0]}: qualquer`, m2: `${PESSOAS[1]}: qualquer` }
const ORDENS = ['Recentes', 'Mais antigos', `Nota ${PESSOAS[0]}`, `Nota ${PESSOAS[1]}`, 'Média', 'A–Z', 'Plataforma', 'Gênero']

const br = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
const tem = (n) => typeof n === 'number'
const media = (ns) => ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : null
const nota = (v) => v === '' || v == null || !Number.isFinite(+v) ? null : Math.min(5, Math.max(0, +(+v).toFixed(2)))

const Plataforma = ({ nome }) => (
  <span className="flex items-center gap-1">
    {PLATAFORMAS[nome] ? <img src={`https://www.google.com/s2/favicons?domain=${PLATAFORMAS[nome]}&sz=64`} alt="" className="size-4 rounded" /> : '🍿'}
    {nome}
  </span>
)

const Chips = ({ opcoes, marcados, mudar, mostrar }) => (
  <div className="flex flex-wrap gap-2">
    {opcoes.map((o) => <button type="button" key={o} aria-pressed={marcados.includes(o)} onClick={() => mudar(o)} className={`rounded-full px-3 py-1 text-sm ${marcados.includes(o) ? 'bg-blue-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>{mostrar ? mostrar(o) : o}</button>)}
  </div>
)

export default function Cinema({ caminho, pessoal }) {
  const base = useLista(caminho)
  const lista = pessoal ? { ...base, itens: base.itens.map((f) => ({ ...f, meu: true })) } : base
  const ordens = pessoal ? ORDENS.filter((o) => !o.startsWith('Nota ')) : ORDENS
  const [tipo, setTipo] = useState('Todos')
  const [filtros, setFiltros] = useState(VAZIO)
  const [mostrar, setMostrar] = useState(false)
  const [vista, setVista] = useState(() => localStorage.getItem('cinema-vista') || 'Blocos')
  const [buscando, setBuscando] = useState(false)
  const trilho = useRef(null)
  const [foco, setFoco] = useState(0)
  const toque = useRef(null)
  const [sorteado, setSorteado] = useState(null)
  const [ordem, setOrdem] = useState('Recentes')
  const [busca, setBusca] = useState('')
  const [edit, setEdit] = useState(null)
  const [apagar, setApagar] = useState(false)

  const abrir = (f) => { setApagar(false); setEdit({ titulo: '', tipo: 'Filme', status: 'Quero assistir', generos: [], plataformas: [], data: '', ...f, n1: f?.n1 ?? '', n2: f?.n2 ?? '' }) }
  const alternar = (campo) => (o) => setEdit({ ...edit, [campo]: edit[campo].includes(o) ? edit[campo].filter((x) => x !== o) : [...edit[campo], o] })
  const salvar = async () => {
    if (!edit.titulo.trim()) return
    const { id, ...d } = edit
    const dados = { ...d, titulo: d.titulo.trim(), n1: nota(d.n1), n2: nota(d.n2), temporada: d.status === 'Aguardando temporada' && +d.temporada >= 1 ? Math.floor(+d.temporada) : null }
    setEdit(null)
    if (!dados.capa && CHAVE) dados.capa = await buscarCapa(dados.titulo, dados.tipo)
    ;(id ? lista.set(id, dados) : lista.add(dados)).catch((e) => alert(`Não foi possível salvar: ${e.code}`))
  }
  const completarCapas = async () => {
    setBuscando(true)
    for (const f of lista.itens.filter((x) => !x.capa)) {
      const capa = await buscarCapa(f.titulo, f.tipo)
      if (capa) await lista.set(f.id, { capa })
    }
    setBuscando(false)
  }
  const sortear = () => {
    const fila = lista.itens.filter((f) => f.status === 'Quero assistir')
    const outros = fila.filter((f) => f.id !== sorteado?.id)
    fila.length ? setSorteado((outros[0] ? outros : fila)[Math.floor(Math.random() * (outros.length || fila.length))]) : alert('Adicionem algo em “Quero assistir” primeiro.')
  }
  const importar = () => NOTION.forEach((linha, i) => {
    const [titulo, t, g, s, n1, n2, p, data = ''] = linha.split('|')
    lista.salvar(`notion-${i}`, { titulo, tipo: t, generos: g.split(','), status: s, n1: +n1, n2: +n2, plataformas: p.split(','), data })
  })

  const nota1 = lista.itens.map((f) => f.n1).filter(tem)
  const nota2 = lista.itens.map((f) => f.n2).filter(tem)
  const resumo = pessoal ? [
    ['Assistidos', lista.itens.filter((f) => f.status === 'Assistido').length],
    ['Minha média', media(nota1)],
    ['Na fila', lista.itens.filter((f) => f.status === 'Quero assistir').length],
  ] : [
    ['Assistidos', lista.itens.filter((f) => f.status === 'Assistido').length],
    [`Média ${PESSOAS[0]}`, media(nota1)],
    [`Média ${PESSOAS[1]}`, media(nota2)],
  ]
  const geral = (f) => media([f.n1, f.n2].filter(tem)) ?? -1
  const min = (v) => parseFloat(v.split(': ')[1]) || 0
  const anos = [...new Set(lista.itens.map((f) => f.data?.slice(0, 4)).filter(Boolean))].sort().reverse()
  const ativos = Object.keys(VAZIO).filter((k) => filtros[k] !== VAZIO[k]).length
  const opcoes = {
    st: Object.keys(STATUS), pl: Object.keys(PLATAFORMAS), ge: GENEROS, an: anos,
    m1: ['3+', '4+', '4.5+', '5'].map((n) => `${PESSOAS[0]}: ${n}`), m2: ['3+', '4+', '4.5+', '5'].map((n) => `${PESSOAS[1]}: ${n}`),
  }
  const texto = (a, b) => (a || 'zzz').localeCompare(b || 'zzz')
  const novos = (a, b) => (b.data || '').localeCompare(a.data || '') || (b.criado?.seconds || 0) - (a.criado?.seconds || 0)
  const comparar = [
    novos,
    (a, b) => texto(a.data, b.data),
    (a, b) => (b.n1 ?? -1) - (a.n1 ?? -1),
    (a, b) => (b.n2 ?? -1) - (a.n2 ?? -1),
    (a, b) => geral(b) - geral(a),
    (a, b) => texto(a.titulo, b.titulo),
    (a, b) => texto(a.plataformas?.[0], b.plataformas?.[0]),
    (a, b) => texto(a.generos?.[0], b.generos?.[0]),
  ][ORDENS.indexOf(ordem)]
  const visiveis = lista.itens
    .filter((f) => (tipo === 'Todos' || f.tipo === tipo) && f.titulo.toLowerCase().includes(busca.toLowerCase())
      && (filtros.st === VAZIO.st || f.status === filtros.st)
      && (filtros.pl === VAZIO.pl || f.plataformas?.includes(filtros.pl))
      && (filtros.ge === VAZIO.ge || f.generos?.includes(filtros.ge))
      && (filtros.an === VAZIO.an || f.data?.startsWith(filtros.an))
      && (!min(filtros.m1) || f.n1 >= min(filtros.m1))
      && (!min(filtros.m2) || f.n2 >= min(filtros.m2)))
    .sort(comparar)
  const trocarVista = (v) => { setVista(v); localStorage.setItem('cinema-vista', v) }
  const onde = (f) => <span className="flex flex-wrap gap-3 text-xs">{(f.plataformas || []).map((p) => <Plataforma key={p} nome={p} />)}</span>

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {resumo.map(([t, v]) => <div key={t} className="cartao text-center"><strong className="block text-2xl">{tem(v) ? br(v) : '–'}</strong><small className="opacity-60">{t}</small></div>)}
      </div>
      <div className="flex rounded-xl bg-black/10 p-1 dark:bg-white/10">
        {['Todos', ...TIPOS].map((t) => <button key={t} onClick={() => setTipo(t)} className={`flex-1 rounded-lg py-1.5 text-sm ${tipo === t ? 'bg-white font-semibold shadow dark:bg-white/20' : 'opacity-60'}`}>{t}</button>)}
      </div>
      <div className="flex gap-2">
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar título" className="campo" />
        <button aria-expanded={mostrar} onClick={() => setMostrar(!mostrar)} className={`cartao shrink-0 py-2! text-sm ${ativos ? 'font-bold text-blue-500' : ''}`}>Filtros{ativos ? ` (${ativos})` : ''}</button>
      </div>
      {mostrar && (
        <div className="grid grid-cols-2 gap-2">
          {Object.keys(VAZIO).filter((k) => !pessoal || !k.startsWith('m')).map((k) => <Seletor key={k} valor={filtros[k]} mudar={(v) => setFiltros({ ...filtros, [k]: v })} opcoes={[VAZIO[k], ...opcoes[k]]} />)}
          <Seletor valor={ordem} mudar={setOrdem} opcoes={ordens} />
          <button onClick={() => { setFiltros(VAZIO); setOrdem('Recentes') }} className="text-sm text-blue-500">Limpar filtros</button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl bg-black/10 p-1 dark:bg-white/10">
          {['Blocos', 'Lista', 'Cartas', 'Destaque'].map((v) => <button key={v} onClick={() => trocarVista(v)} className={`rounded-lg px-3 py-1 text-sm ${vista === v ? 'bg-white shadow dark:bg-white/20' : 'opacity-60'}`}>{v}</button>)}
        </div>
        <button onClick={sortear} className="cartao ml-auto py-1.5! text-sm">🎲 Sortear</button>
        <button onClick={() => abrir()} className="botao">Adicionar</button>
      </div>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {!pessoal && !lista.itens.length && <button onClick={importar} className="cartao w-full text-blue-500">Importar a lista do Notion ({NOTION.length} títulos)</button>}
      {!!lista.itens.length && !visiveis.length && <p className="py-6 text-center opacity-60">Nada com esses filtros.</p>}
      {CHAVE && lista.itens.some((f) => !f.capa) && <button disabled={buscando} onClick={completarCapas} className="text-sm text-blue-500">{buscando ? 'Buscando capas…' : 'Buscar capas que faltam'}</button>}

      {vista === 'Blocos' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {visiveis.map((f) => (
            <button key={f.id} onClick={() => abrir(f)} className="cartao flex gap-3 overflow-hidden rounded-3xl! p-2.5! text-left hover:-translate-y-1 hover:shadow-xl">
              <Capa f={f} className="min-h-40 w-28 shrink-0 self-stretch rounded-2xl" />
              <span className="min-w-0 flex-1 space-y-2 py-1">
                <span className="flex flex-wrap gap-1"><Selo tipo={f.tipo} /><Status s={f.status} t={f.temporada} /></span>
                <strong className="block leading-tight">{f.titulo}</strong>
                <span className="block text-xs opacity-50">{(f.generos || []).join(' · ')}</span>
                {onde(f)}
                <Notas f={f} />
              </span>
            </button>
          ))}
        </div>
      )}
      {vista === 'Lista' && (
        <div className="space-y-2">
          {visiveis.map((f) => (
            <button key={f.id} onClick={() => abrir(f)} className={`cartao flex w-full items-center gap-3 border-l-4 p-2! text-left hover:shadow-lg ${TIPO[f.tipo]?.[2]}`}>
              <Capa f={f} className="h-16 w-11 shrink-0 rounded-lg" />
              <span className="min-w-0 flex-1 space-y-1">
                <strong className="block truncate">{f.titulo}</strong>
                <span className="flex flex-wrap items-center gap-2"><Selo tipo={f.tipo} /><Status s={f.status} t={f.temporada} /></span>
              </span>
              <Notas f={f} />
            </button>
          ))}
        </div>
      )}
      {vista === 'Cartas' && (
        <div>
          <div ref={trilho} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
            {visiveis.map((f) => (
              <button key={f.id} onClick={() => abrir(f)} className="cartao w-60 shrink-0 snap-center space-y-2 p-3! text-left hover:-translate-y-1">
                <Capa f={f} className="aspect-2/3 w-full rounded-xl shadow-lg" />
                <span className="flex items-center justify-between gap-2"><Selo tipo={f.tipo} /><Status s={f.status} t={f.temporada} /></span>
                <strong className="block truncate">{f.titulo}</strong>
                {onde(f)}
                <Notas f={f} />
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-4">
            {[['‹', -256, 'Anterior'], ['›', 256, 'Próximo']].map(([s, x, r]) => <button key={r} aria-label={r} onClick={() => trilho.current.scrollBy({ left: x, behavior: 'smooth' })} className="cartao size-10 p-0! text-2xl">{s}</button>)}
          </div>
        </div>
      )}
      {vista === 'Destaque' && !!visiveis.length && (() => {
        const atual = Math.min(foco, visiveis.length - 1)
        const ir = (n) => setFoco(Math.min(visiveis.length - 1, Math.max(0, n)))
        return (
          <div tabIndex={0} aria-label="Carrossel" onKeyDown={(e) => { if (e.key === 'ArrowLeft') ir(atual - 1); if (e.key === 'ArrowRight') ir(atual + 1) }}
            onPointerDown={(e) => { toque.current = e.clientX }}
            onPointerUp={(e) => { const d = e.clientX - toque.current; toque.current = Math.abs(d) > 40 ? 'arrastou' : null; if (toque.current) ir(atual - Math.sign(d)) }}
            className="relative touch-pan-y overflow-hidden rounded-4xl bg-neutral-950 py-6 text-white outline-none select-none">
            {visiveis[atual].capa && <img src={visiveis[atual].capa} alt="" className="absolute inset-0 size-full scale-125 object-cover opacity-40 blur-3xl" />}
            <div className="relative h-104">
              {visiveis.map((f, n) => {
                const d = n - atual
                const perto = Math.abs(d)
                if (perto > 3) return null
                return (
                  <button key={f.id} aria-label={f.titulo} onClick={() => { if (toque.current !== 'arrastou') { if (d) ir(n); else abrir(f) } }}
                    style={{ transform: `translateX(calc(-50% + ${d * 42}%)) scale(${1 - perto * 0.13})`, zIndex: 10 - perto, opacity: perto > 2 ? 0 : 1, filter: `brightness(${1 - perto * 0.28})`, transition: 'all .55s cubic-bezier(.22,1,.36,1)' }}
                    className="absolute top-0 left-1/2 h-full w-64 overflow-hidden rounded-[1.75rem] bg-neutral-900 text-left shadow-2xl ring-1 ring-white/20">
                    <Capa f={f} className="absolute inset-0 size-full" />
                    <span className="absolute inset-x-3 top-3 flex justify-between gap-1"><Selo tipo={f.tipo} /><Status s={f.status} t={f.temporada} /></span>
                    <span className={`absolute inset-x-2 bottom-2 isolate block overflow-hidden rounded-3xl border border-white/20 bg-neutral-900 transition-opacity duration-300 ${d ? 'opacity-0' : ''}`}>
                      {/* vidro fosco feito com a própria capa desfocada: backdrop-filter falha dentro de elementos animados */}
                      {f.capa && <img src={f.capa} alt="" aria-hidden="true" draggable="false" className="absolute inset-0 -z-10 size-full scale-150 object-cover object-bottom blur-2xl" />}
                      <span className="block space-y-2 bg-black/50 p-3">
                        <strong className="block text-lg leading-tight">{f.titulo}</strong>
                        <span className="block text-xs opacity-70">{(f.generos || []).join(' · ')}</span>
                        {onde(f)}
                        <Notas f={f} />
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="relative mt-4 flex items-center justify-center gap-5">
              <button aria-label="Anterior" onClick={() => ir(atual - 1)} className="size-10 rounded-full bg-white/15 text-2xl backdrop-blur">‹</button>
              <span className="w-16 text-center text-sm tabular-nums opacity-70">{atual + 1} / {visiveis.length}</span>
              <button aria-label="Próximo" onClick={() => ir(atual + 1)} className="size-10 rounded-full bg-white/15 text-2xl backdrop-blur">›</button>
            </div>
          </div>
        )
      })()}
      {lista.itens.some((f) => f.capa?.includes('tmdb.org')) && <p className="text-[11px] opacity-50">Capas: <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="underline">TMDB</a>. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>}
      {sorteado && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setSorteado(null)}>
          <div key={sorteado.id} role="dialog" aria-label="Sorteado" onClick={(e) => e.stopPropagation()} className="menu max-h-full w-72 space-y-3 overflow-y-auto rounded-3xl p-4 text-center">
            <p className="text-xs font-semibold tracking-widest uppercase opacity-60">{pessoal ? 'Hoje você vai de' : 'Hoje vocês vão de'}</p>
            <Capa f={sorteado} className="mx-auto aspect-2/3 w-44 rounded-2xl shadow-2xl" />
            <h2 className="text-xl font-bold">{sorteado.titulo}</h2>
            <p className="text-sm opacity-70">{[sorteado.tipo, ...(sorteado.generos || [])].join(' · ')}</p>
            <div className="flex justify-center">{onde(sorteado)}</div>
            <button onClick={() => { lista.set(sorteado.id, { status: 'Assistindo' }); setSorteado(null) }} className="botao w-full">Vamos assistir</button>
            <div className="flex justify-between text-sm text-blue-500">
              <button onClick={sortear}>Sortear outro</button>
              <button onClick={() => setSorteado(null)}>Fechar</button>
            </div>
          </div>
        </div>
      )}
      {edit && (
        <Folha fechar={() => setEdit(null)}>
          <div className="clear-both space-y-3 pt-3">
            <input value={edit.titulo} onChange={(e) => setEdit({ ...edit, titulo: e.target.value })} placeholder="Título" className="campo font-semibold" />
            <Chips opcoes={TIPOS} marcados={[edit.tipo]} mudar={(v) => setEdit({ ...edit, tipo: v })} />
            <h3 className="font-semibold">Status</h3>
            <Chips opcoes={Object.keys(STATUS)} marcados={[edit.status]} mudar={(v) => setEdit({ ...edit, status: v })} />
            {edit.status === 'Aguardando temporada' && (
              <label className="block text-sm">Qual temporada está esperando?
                <input type="number" min="1" step="1" inputMode="numeric" value={edit.temporada ?? ''} onChange={(e) => setEdit({ ...edit, temporada: e.target.value })} placeholder="Ex.: 5" className="campo mt-1" />
              </label>
            )}
            <h3 className="font-semibold">Onde</h3>
            <Chips opcoes={Object.keys(PLATAFORMAS)} marcados={edit.plataformas} mudar={alternar('plataformas')} mostrar={(p) => <Plataforma nome={p} />} />
            <h3 className="font-semibold">Gênero</h3>
            <Chips opcoes={GENEROS} marcados={edit.generos} mudar={alternar('generos')} />
            <div className="grid grid-cols-2 gap-2">
              {(pessoal ? ['Eu'] : PESSOAS).map((p, i) => <div key={p} className="text-sm">{pessoal ? 'Minha nota' : `Nota ${p}`} (0 a 5)<Numero rotulo={`Nota ${p}`} passo={0.25} valor={edit[`n${i + 1}`]} mudar={(v) => setEdit({ ...edit, [`n${i + 1}`]: v })} /></div>)}
            </div>
            <input value={edit.capa || ''} onChange={(e) => setEdit({ ...edit, capa: e.target.value })} placeholder="Link da capa (vazio = buscar sozinho)" aria-label="Link da capa" className="campo" />
            <label className="block text-sm">Assistido em<input type="date" value={edit.data} onChange={(e) => setEdit({ ...edit, data: e.target.value })} className="campo" /></label>
            <button onClick={salvar} className="botao w-full">Salvar</button>
            {edit.id && <button onClick={() => { if (!apagar) return setApagar(true); lista.del(edit.id); setEdit(null) }} className="w-full text-red-500">{apagar ? 'Toque de novo para apagar' : 'Apagar'}</button>}
          </div>
        </Folha>
      )}
    </div>
  )
}