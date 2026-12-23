import { useState } from 'react'
import { useLista } from './data'
import Seletor from './Seletor'
import Numero from './Numero'

const CATS = {
  Hortifruti: ['🥦', 'banana maca tomate cebola alho batata alface cenoura limao laranja fruta verdura manga mamao coentro abacate uva melancia morango brocolis abobrinha'],
  'Carnes e ovos': ['🥩', 'carne frango peixe ovo linguica presunto atum salsicha bacon tilapia patinho sadia perdigao seara friboi'],
  Laticínios: ['🧀', 'leite queijo iogurte manteiga requeijao danone nestle italac betania activia yakult'],
  Mercearia: ['🛒', 'arroz feijao macarrao acucar sal cafe oleo azeite farinha aveia biscoito bolacha molho cuscuz chocolate nescau nutella miojo oreo maionese ketchup'],
  Padaria: ['🍞', 'pao bolo torrada bisnaguinha'],
  Bebidas: ['🥤', 'suco agua refrigerante cha monster redbull h2oh guarana fanta coca cocacola pepsi sprite kuat sukita gatorade energetico cerveja heineken skol brahma vinho'],
  Limpeza: ['🧽', 'sabao detergente amaciante desinfetante esponja sanitaria omo veja ype bombril alvejante'],
  Higiene: ['🧴', 'shampoo sabonete papel creme desodorante condicionador colgate dove rexona nivea absorvente'],
  Outros: ['📦', ''],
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

export default function Compras() {
  const lista = useLista('casal/dados/compras')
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
    lista.set(edit.id, { texto: edit.texto.trim(), qtd: +edit.qtd || 1, categoria: edit.categoria === 'Automática' ? '' : edit.categoria })
    setEdit(null)
  }
  const grupos = {}
  lista.itens.forEach((i) => (grupos[i.categoria || detectar(i.texto)] ||= []).push(i))
  const feitos = lista.itens.filter((i) => i.feito)
  return (
    <div className="space-y-4">
      <form onSubmit={salvar} className="space-y-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="O que precisa comprar?" className="campo" />
        <div className="flex gap-2">
          <div className="flex-1 min-h-full"><Seletor valor={cat} mudar={setCat} opcoes={opcoes} /></div>
          <div className="w-36"><Numero rotulo="Quantidade" valor={qtd} mudar={setQtd} /></div>
          <button className="botao">Adicionar</button>
        </div>
      </form>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {!!lista.itens.length && (
        <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/15"><div className="h-full bg-green-500 transition-all duration-500" style={{ width: `${(feitos.length / lista.itens.length) * 100}%` }} /></div>
      )}
      {Object.entries(grupos).map(([nome, itens]) => (
        <section key={nome}>
          <h3 className="mb-1 font-semibold">{CATS[nome]?.[0]} {nome}</h3>
          <ul className="space-y-2">
            {itens.map((i) => edit?.id === i.id ? (
              <li key={i.id} className="cartao">
                <form onSubmit={salvarEdicao} className="space-y-2">
                  <input required value={edit.texto} onChange={(e) => setEdit({ ...edit, texto: e.target.value })} className="campo" />
                  <Numero rotulo="Quantidade" valor={edit.qtd} mudar={(v) => setEdit({ ...edit, qtd: v })} />
                  <Seletor valor={edit.categoria} mudar={(v) => setEdit({ ...edit, categoria: v })} opcoes={opcoes} />
                  <button className="botao">Salvar</button>
                </form>
              </li>
            ) : (
              <li key={i.id} className={`flex items-center gap-2 rounded-2xl p-2 transition hover:translate-x-1 hover:shadow-lg ${i.feito ? 'bg-green-500/20' : 'bg-white/70 dark:bg-white/10'}`}>
                <button aria-pressed={i.feito} onClick={() => lista.set(i.id, { feito: !i.feito })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full transition-all duration-300 ${i.feito ? 'rotate-360 bg-green-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>{i.feito ? '✓' : CATS[nome]?.[0]}</span>
                  <span className={i.feito ? 'line-through opacity-50' : 'font-medium'}>{i.texto}</span>
                  <span className="ml-auto rounded-full bg-blue-500/15 px-2 text-sm text-blue-500">{i.qtd || 1}×</span>
                </button>
                <button aria-label={`Editar ${i.texto}`} onClick={() => setEdit({ ...i, qtd: String(i.qtd || 1), categoria: i.categoria || 'Automática' })} className="px-2 opacity-50 hover:opacity-100">✎</button>
                <button aria-label={`Apagar ${i.texto}`} onClick={() => lista.del(i.id)} className="px-2 text-xl opacity-50 hover:text-red-500">×</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!!feitos.length && <button onClick={() => feitos.forEach((i) => lista.del(i.id))} className="text-blue-500">Limpar comprados</button>}
    </div>
  )
}
