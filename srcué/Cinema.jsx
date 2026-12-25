import { useState } from 'react'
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

export default function Cinema() {
  const lista = useLista('casal/dados/filmes')
  const [tipo, setTipo] = useState('Todos')
  const [status, setStatus] = useState('Todos os status')
  const [ordem, setOrdem] = useState('Recentes')
  const [busca, setBusca] = useState('')
  const [edit, setEdit] = useState(null)
  const [apagar, setApagar] = useState(false)

  const abrir = (f) => { setApagar(false); setEdit({ titulo: '', tipo: 'Filme', status: 'Quero assistir', generos: [], plataformas: [], data: '', ...f, n1: f?.n1 ?? '', n2: f?.n2 ?? '' }) }
  const alternar = (campo) => (o) => setEdit({ ...edit, [campo]: edit[campo].includes(o) ? edit[campo].filter((x) => x !== o) : [...edit[campo], o] })
  const salvar = () => {
    if (!edit.titulo.trim()) return
    const { id, ...d } = edit
    const dados = { ...d, titulo: d.titulo.trim(), n1: nota(d.n1), n2: nota(d.n2) }
    ;(id ? lista.set(id, dados) : lista.add(dados)).catch((e) => alert(`Não foi possível salvar: ${e.code}`))
    setEdit(null)
  }
  const sortear = () => {
    const fila = lista.itens.filter((f) => f.status === 'Quero assistir')
    fila.length ? abrir(fila[Math.floor(Math.random() * fila.length)]) : alert('Adicionem algo em “Quero assistir” primeiro.')
  }
  const importar = () => NOTION.forEach((linha, i) => {
    const [titulo, t, g, s, n1, n2, p, data = ''] = linha.split('|')
    lista.salvar(`notion-${i}`, { titulo, tipo: t, generos: g.split(','), status: s, n1: +n1, n2: +n2, plataformas: p.split(','), data })
  })

  const nota1 = lista.itens.map((f) => f.n1).filter(tem)
  const nota2 = lista.itens.map((f) => f.n2).filter(tem)
  const sintonia = media(lista.itens.filter((f) => tem(f.n1) && tem(f.n2)).map((f) => 100 - Math.abs(f.n1 - f.n2) * 20))
  const resumo = [
    ['Assistidos', lista.itens.filter((f) => f.status === 'Assistido').length],
    [`Média ${PESSOAS[0]}`, media(nota1)],
    [`Média ${PESSOAS[1]}`, media(nota2)],
    ['Sintonia', sintonia === null ? null : `${Math.round(sintonia)}%`],
  ]
  const geral = (f) => media([f.n1, f.n2].filter(tem)) ?? -1
  const visiveis = lista.itens
    .filter((f) => (tipo === 'Todos' || f.tipo === tipo) && (status === 'Todos os status' || f.status === status) && f.titulo.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => ordem === 'A–Z' ? a.titulo.localeCompare(b.titulo) : ordem === 'Melhores' ? geral(b) - geral(a) : (b.data || '').localeCompare(a.data || '') || (b.criado?.seconds || 0) - (a.criado?.seconds || 0))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {resumo.map(([t, v]) => <div key={t} className="cartao"><strong className="block text-2xl">{tem(v) ? br(v) : v ?? '–'}</strong><small className="opacity-60">{t}</small></div>)}
      </div>
      <div className="flex rounded-xl bg-black/10 p-1 dark:bg-white/10">
        {['Todos', ...TIPOS].map((t) => <button key={t} onClick={() => setTipo(t)} className={`flex-1 rounded-lg py-1.5 text-sm ${tipo === t ? 'bg-white shadow dark:bg-white/20' : 'opacity-60'}`}>{t}</button>)}
      </div>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar título" className="campo" />
      <div className="grid grid-cols-2 gap-2">
        <Seletor valor={status} mudar={setStatus} opcoes={['Todos os status', ...Object.keys(STATUS)]} />
        <Seletor valor={ordem} mudar={setOrdem} opcoes={['Recentes', 'Melhores', 'A–Z']} />
        <button onClick={() => abrir()} className="botao">Adicionar</button>
        <button onClick={sortear} className="cartao !py-2 font-semibold">🎲 O que assistir?</button>
      </div>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {!lista.itens.length && <button onClick={importar} className="cartao w-full text-blue-500">Importar a lista do Notion ({NOTION.length} títulos)</button>}
      <div className="grid gap-3 sm:grid-cols-2">
        {visiveis.map((f) => (
          <button key={f.id} onClick={() => abrir(f)} className="cartao space-y-2 text-left hover:-translate-y-1 hover:shadow-lg">
            <span className="flex items-start justify-between gap-2">
              <strong>{f.titulo}</strong>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] text-white ${STATUS[f.status]}`}>{f.status}</span>
            </span>
            <span className="block text-xs opacity-60">{[f.tipo, ...(f.generos || [])].join(' · ')}</span>
            <span className="flex flex-wrap gap-3 text-xs">{(f.plataformas || []).map((p) => <Plataforma key={p} nome={p} />)}</span>
            {PESSOAS.map((p, i) => {
              const n = [f.n1, f.n2][i]
              return (
                <span key={p} className="flex items-center gap-2 text-xs">
                  <span className="w-8 opacity-60">{p}</span>
                  <b className="w-8">{tem(n) ? br(n) : '–'}</b>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/15"><span className="block h-full rounded-full bg-amber-500" style={{ width: `${(n || 0) * 20}%` }} /></span>
                </span>
              )
            })}
          </button>
        ))}
      </div>
      {edit && (
        <Folha fechar={() => setEdit(null)}>
          <div className="clear-both space-y-3 pt-3">
            <input value={edit.titulo} onChange={(e) => setEdit({ ...edit, titulo: e.target.value })} placeholder="Título" className="campo font-semibold" />
            <Chips opcoes={TIPOS} marcados={[edit.tipo]} mudar={(v) => setEdit({ ...edit, tipo: v })} />
            <h3 className="font-semibold">Status</h3>
            <Chips opcoes={Object.keys(STATUS)} marcados={[edit.status]} mudar={(v) => setEdit({ ...edit, status: v })} />
            <h3 className="font-semibold">Onde</h3>
            <Chips opcoes={Object.keys(PLATAFORMAS)} marcados={edit.plataformas} mudar={alternar('plataformas')} mostrar={(p) => <Plataforma nome={p} />} />
            <h3 className="font-semibold">Gênero</h3>
            <Chips opcoes={GENEROS} marcados={edit.generos} mudar={alternar('generos')} />
            <div className="grid grid-cols-2 gap-2">
              {PESSOAS.map((p, i) => <div key={p} className="text-sm">Nota {p} (0 a 5)<Numero rotulo={`Nota ${p}`} passo={0.25} valor={edit[`n${i + 1}`]} mudar={(v) => setEdit({ ...edit, [`n${i + 1}`]: v })} /></div>)}
            </div>
            <label className="block text-sm">Assistido em<input type="date" value={edit.data} onChange={(e) => setEdit({ ...edit, data: e.target.value })} className="campo" /></label>
            <button onClick={salvar} className="botao w-full">Salvar</button>
            {edit.id && <button onClick={() => { if (!apagar) return setApagar(true); lista.del(edit.id); setEdit(null) }} className="w-full text-red-500">{apagar ? 'Toque de novo para apagar' : 'Apagar'}</button>}
          </div>
        </Folha>
      )}
    </div>
  )
}
