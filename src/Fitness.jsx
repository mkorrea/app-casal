import { useState } from 'react'
import { useLista } from './data'
import { reduzir } from './Ajustes'
import { INGREDIENTES, RECEITAS, TIPOS } from './receitas'

const porPorcao = (r) => Math.round(r.ingredientes.reduce((s, i) => s + i.kcal, 0) / r.porcoes)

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

function Nova({ salvar }) {
  const [itens, setItens] = useState([])
  const [nome, setNome] = useState('Ovo')
  const [g, setG] = useState('')
  const [foto, setFoto] = useState('')
  const incluir = () => {
    if (!(+g > 0)) return
    setItens([...itens, { nome, g: +g, kcal: (INGREDIENTES[nome] * g) / 100 }])
    setG('')
  }
  const enviar = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    salvar({ ...d, porcoes: +d.porcoes || 1, ingredientes: itens, foto })
  }
  return (
    <form onSubmit={enviar} className="space-y-3">
      <h2 className="text-2xl font-bold">Nova receita</h2>
      <input name="nome" required placeholder="Nome" className="campo" />
      <div className="flex gap-2">
        <select name="tipo" aria-label="Refeição" className="campo">{TIPOS.map((t) => <option key={t}>{t}</option>)}</select>
        <input name="porcoes" type="number" min="1" placeholder="Porções" className="campo !w-28" />
      </div>
      <div className="flex gap-2">
        <select value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Ingrediente" className="campo">{Object.keys(INGREDIENTES).sort().map((n) => <option key={n}>{n}</option>)}</select>
        <input value={g} onChange={(e) => setG(e.target.value)} type="number" min="1" placeholder="g" className="campo !w-20" />
        <button type="button" onClick={incluir} className="botao">+</button>
      </div>
      {itens.map((i, n) => (
        <p key={n} className="flex justify-between text-sm">{i.g} g de {i.nome}
          <button type="button" onClick={() => setItens(itens.filter((_, x) => x !== n))} className="text-red-500">Remover</button>
        </p>
      ))}
      <label className="cartao block text-blue-500">{foto ? 'Foto escolhida' : 'Adicionar foto (opcional)'}<input type="file" accept="image/*" className="hidden" onChange={async (e) => e.target.files[0] && setFoto(await reduzir(e.target.files[0], 700))} /></label>
      <textarea name="preparo" rows={4} required placeholder="Modo de preparo, um passo por linha" className="campo" />
      <button disabled={!itens.length} className="botao w-full disabled:opacity-40">Salvar receita</button>
    </form>
  )
}

export function Receitas() {
  const minhas = useLista('casal/dados/receitas')
  const compras = useLista('casal/dados/compras')
  const [filtro, setFiltro] = useState('Todas')
  const [aberta, setAberta] = useState(null)
  const [nova, setNova] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const todas = [...minhas.itens.map((r) => ({ tipo: 'Lanche', emoji: '🍽️', preparo: '', propria: true, ...r })), ...RECEITAS]
  const visiveis = todas.filter((r) => filtro === 'Todas' || r.tipo === filtro)
  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['Todas', ...TIPOS].map((t) => (
          <button key={t} onClick={() => setFiltro(t)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${filtro === t ? 'bg-green-600 text-white' : 'cartao !rounded-full !py-1.5'}`}>{t}</button>
        ))}
      </div>
      <button onClick={() => setNova(true)} className="botao">Nova receita</button>
      {minhas.erro && <p role="alert" className="text-red-500">Erro ao carregar suas receitas ({minhas.erro}).</p>}
      {!visiveis.length && <p className="py-6 text-center opacity-60">Nenhuma receita aqui.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {visiveis.map((r) => (
          <button key={r.id} onClick={() => { setAberta(r); setEnviado(false) }} className="cartao !p-2 text-left transition hover:-translate-y-1">
            {r.foto && <img src={r.foto} alt="" className="h-28 w-full rounded-xl object-cover" />}
            <span className="mt-2 block text-xs font-semibold text-green-600 uppercase">{r.tipo}</span>
            <strong className="mt-2 block leading-tight">{r.nome}</strong>
            <span className="text-sm opacity-60">{porPorcao(r)} kcal{r.minutos ? `, ${r.minutos} min` : ''}</span>
          </button>
        ))}
      </div>
      {aberta && (
        <Folha fechar={() => setAberta(null)}>
          {aberta.foto && <img src={aberta.foto} alt="" className="clear-both h-48 w-full rounded-2xl object-cover" />}
          <h2 className="mt-2 text-2xl font-bold">{aberta.nome}</h2>
          <p className="opacity-60">{aberta.tipo}. {aberta.porcoes} porção(ões), {porPorcao(aberta)} kcal cada.</p>
          <h3 className="mt-4 mb-1 font-semibold">Ingredientes</h3>
          <ul className="divide-y divide-current/10">
            {aberta.ingredientes.map((i, n) => (
              <li key={n} className="flex justify-between py-1.5"><span>{i.g ? `${i.g} g de ` : ''}{i.nome}</span><span className="opacity-60">{Math.round(i.kcal)} kcal</span></li>
            ))}
          </ul>
          <h3 className="mt-4 mb-1 font-semibold">Modo de preparo</h3>
          {aberta.preparo
            ? <ol className="list-decimal space-y-1 pl-5">{aberta.preparo.split('\n').filter(Boolean).map((p, n) => <li key={n}>{p}</li>)}</ol>
            : <p className="opacity-60">Sem modo de preparo.</p>}
          <button disabled={enviado} onClick={() => { aberta.ingredientes.forEach((i) => compras.add({ texto: i.nome, feito: false })); setEnviado(true) }} className="botao mt-5 w-full disabled:opacity-60">
            {enviado ? 'Adicionado às compras' : 'Adicionar às compras'}
          </button>
          {aberta.propria && <button onClick={() => { if (confirm('Apagar esta receita?')) { minhas.del(aberta.id); setAberta(null) } }} className="mt-3 w-full text-red-500">Apagar receita</button>}
        </Folha>
      )}
      {nova && <Folha fechar={() => setNova(false)}><Nova salvar={(d) => { minhas.add(d); setNova(false) }} /></Folha>}
    </div>
  )
}

export function Ingredientes() {
  const [busca, setBusca] = useState('')
  const achados = Object.entries(INGREDIENTES).filter(([n]) => n.toLowerCase().includes(busca.toLowerCase())).sort(([a], [b]) => a.localeCompare(b))
  return (
    <div className="space-y-3">
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar ingrediente" className="campo" />
      <p className="text-sm opacity-60">Calorias aproximadas por 100 g.</p>
      <ul className="cartao divide-y divide-current/10">
        {achados.map(([n, k]) => <li key={n} className="flex justify-between py-2"><span>{n}</span><span className="opacity-60">{k} kcal</span></li>)}
      </ul>
    </div>
  )
}
