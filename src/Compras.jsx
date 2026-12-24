import { useState } from 'react'
import { useLista } from './data'
import Seletor from './Seletor'
import Numero from './Numero'
import Grupos from './Grupos'
import Listas from './Listas'
import { X } from 'lucide-react'

const CATS = {
  Hortifruti: ['M5 19C5 9 11 5 19 5c0 8-4 14-14 14Zm0 0 7-7', 'banana maca tomate cebola alho batata alface cenoura limao laranja fruta verdura manga mamao coentro abacate uva melancia morango brocolis abobrinha'],
  'Carnes e ovos': ['M12 3c3.5 0 6.5 6 6.5 11a6.5 6.5 0 0 1-13 0C5.5 9 8.5 3 12 3Z', 'carne frango peixe ovo linguica presunto atum salsicha bacon tilapia patinho sadia perdigao seara friboi'],
  Laticínios: ['M8 3h8v3l2 4v11H6V10l2-4V3Zm-2 7h12M8 6h8', 'leite queijo iogurte manteiga requeijao danone nestle italac betania activia yakult'],
  Mercearia: ['M3 10h18l-2 10H5L3 10Zm5 0 4-6 4 6', 'arroz feijao macarrao acucar sal cafe oleo azeite farinha aveia biscoito bolacha molho cuscuz chocolate nescau nutella miojo oreo maionese ketchup'],
  Padaria: ['M7 5h10a4 4 0 0 1 1 8v6H6v-6a4 4 0 0 1 1-8Z', 'pao bolo torrada bisnaguinha'],
  Bebidas: ['M6 8h12l-1.5 13h-9L6 8Zm6 0 2-5h3', 'suco agua refrigerante cha monster redbull h2oh guarana fanta coca cocacola pepsi sprite kuat sukita gatorade energetico cerveja heineken skol brahma vinho'],
  Limpeza: ['M8 10h7v11H8V10Zm2 0V5h3v5M10 5H7m9-1h2m-2 4h2', 'sabao detergente amaciante desinfetante esponja sanitaria omo veja ype bombril alvejante'],
  Higiene: ['M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12Z', 'shampoo sabonete papel creme desodorante condicionador colgate dove rexona nivea absorvente'],
  Outros: ['M4 8l8-4 8 4v8l-8 4-8-4V8Zm0 0 8 4 8-4m-8 4v8', ''],
}

// aceita uma letra errada, a mais, a menos ou duas trocadas
function parecido(a, b) {
  if (a === b || a === b + 's' || a === b + 'es') return true
  if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (a[i] === b[i]) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}

function detectar(nome) {
  const palavras = nome.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/[^a-z0-9]+/).filter(Boolean)
  for (const teste of [(p, k) => p === k, parecido]) {
    for (const p of palavras) {
      const achou = Object.keys(CATS).find((c) => CATS[c][1].split(' ').some((k) => k && teste(p, k)))
      if (achou) return achou
    }
  }
  return 'Outros'
}

const Icone = ({ d }) => <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

export default function Compras() {
  const tudo = useLista('casal/dados/compras')
  const [atual, setAtual] = useState(() => localStorage.getItem('compras-lista') || '')
  const escolher = (id) => { setAtual(id); localStorage.setItem('compras-lista', id) }
  const lista = { ...tudo, itens: tudo.itens.filter((i) => (i.lista || '') === atual), add: (d) => tudo.add({ ...d, lista: atual }) }
  const contar = (id) => tudo.itens.filter((i) => !i.feito && (i.lista || '') === id).length
  const apagarGrupo = (id) => { tudo.itens.filter((i) => i.lista === id).forEach((i) => tudo.set(i.id, { lista: '' })); escolher('') }
  const [texto, setTexto] = useState('')
  const [qtd, setQtd] = useState('1')
  const [cat, setCat] = useState('Automática')
  const [edit, setEdit] = useState(null)
  const opcoes = ['Automática', ...Object.keys(CATS)]
  const salvar = (e) => {
    e.preventDefault()
    if (!texto.trim()) return
    lista.add({ texto: texto.trim(), qtd: +qtd || 1, feito: false, categoria: cat === 'Automática' ? '' : cat })
    setTexto(''); setQtd('1')
  }
  const salvarEdicao = (e) => {
    e.preventDefault()
    if (!edit.texto.trim()) return
    lista.set(edit.id, { texto: edit.texto.trim(), qtd: edit.qtd })
    setEdit(null)
  }
  const grupos = {}
  lista.itens.forEach((i) => (grupos[i.categoria || detectar(i.texto)] ||= []).push(i))
  const feitos = lista.itens.filter((i) => i.feito)
  return (
    <div className="space-y-4">
      <Grupos atual={atual} escolher={escolher} contar={contar} apagar={apagarGrupo} />
      <form onSubmit={salvar} className="space-y-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="O que precisa comprar?" className="campo" />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="w-36"><Numero rotulo="Quantidade" valor={qtd} mudar={setQtd} /></div>
          <div className="basis-full sm:flex-1 sm:basis-0"><Seletor valor={cat} mudar={setCat} opcoes={opcoes} /></div>
          <button className="botao flex-1 sm:flex-none">Adicionar</button>
        </div>
      </form>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {!!lista.itens.length && (
        <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/15"><div className="h-full bg-green-500 transition-all duration-500" style={{ width: `${(feitos.length / lista.itens.length) * 100}%` }} /></div>
      )}
      {Object.entries(grupos).map(([nome, itens]) => (
        <section key={nome}>
          <h3 className="mb-1.5 flex items-center gap-2 text-sm font-semibold opacity-70"><Icone d={CATS[nome]?.[0]} />{nome}</h3>
          <ul className="space-y-2">
            {itens.map((i) => edit?.id === i.id ? (
              <li key={i.id} className="rounded-2xl bg-white p-2 ring-2 ring-blue-500 dark:bg-white/15">
                <form onSubmit={salvarEdicao} onKeyDown={(e) => e.key === 'Escape' && setEdit(null)} className="flex items-center gap-2">
                  <input autoFocus value={edit.texto} onChange={(e) => setEdit({ ...edit, texto: e.target.value })} aria-label="Nome do produto" className="w-full min-w-0 bg-transparent px-2 text-base outline-none" />
                  <button type="button" aria-label="Diminuir" onClick={() => setEdit({ ...edit, qtd: Math.max(1, edit.qtd - 1) })} className="size-8 shrink-0 rounded-full bg-blue-500/15 text-blue-500">−</button>
                  <b>{edit.qtd}</b>
                  <button type="button" aria-label="Aumentar" onClick={() => setEdit({ ...edit, qtd: edit.qtd + 1 })} className="size-8 shrink-0 rounded-full bg-blue-500/15 text-blue-500">+</button>
                  <button aria-label="Salvar" className="size-8 shrink-0 rounded-full bg-blue-500 text-white">✓</button>
                </form>
              </li>
            ) : (
              <li key={i.id} className={`flex items-center rounded-2xl transition hover:shadow-md ${i.feito ? 'bg-green-500/15' : 'bg-white/60 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15'}`}>
                <button aria-pressed={i.feito} onClick={() => lista.set(i.id, { feito: !i.feito })} className="flex min-w-0 flex-1 items-center gap-3 p-2.5 text-left">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full ${i.feito ? 'bg-green-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>{i.feito ? '✓' : <Icone d={CATS[nome]?.[0]} />}</span>
                  <span className={`wrap-break-words ${i.feito ? 'line-through opacity-50' : 'font-medium'}`}>{i.texto}</span>
                  <span className="ml-auto shrink-0 rounded-full bg-blue-500 px-2.5 py-0.5 text-sm font-bold text-white">{i.qtd || 1}×</span>
                </button>
                <button aria-label={`Editar ${i.texto}`} onClick={() => setEdit({ id: i.id, texto: i.texto, qtd: i.qtd || 1 })} className="size-8 rounded-full opacity-50 hover:bg-blue-500/15 hover:opacity-100">✎</button>
                <button aria-label={`Apagar ${i.texto}`} onClick={() => lista.del(i.id)} className="mr-2 size-8 rounded-full flex justify-center items-center text-lg opacity-50 hover:bg-red-500/70 hover:text-white hover:opacity-100">
                  <X size={16}/>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Listas compras={lista} />
    </div>
  )
}
