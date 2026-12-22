import { useLista } from './data'

const LOJAS = { amazon: 'Amazon', amzn: 'Amazon', mercadolivre: 'Mercado Livre', shopee: 'Shopee', magazineluiza: 'Magalu', magalu: 'Magalu', americanas: 'Americanas', casasbahia: 'Casas Bahia', aliexpress: 'AliExpress', shein: 'Shein', kabum: 'KaBuM!' }

function loja(link) {
  try {
    const host = new URL(link).hostname
    const chave = Object.keys(LOJAS).find((k) => host.split('.').some((p) => p === k))
    return { nome: LOJAS[chave] || host.replace('www.', ''), icone: `https://www.google.com/s2/favicons?domain=${host}&sz=64` }
  } catch { return { nome: 'Sem link' } }
}

const hoje = () => new Date().toLocaleDateString('sv')
const ler = (e) => {
  e.preventDefault()
  const d = Object.fromEntries(new FormData(e.target))
  e.target.reset()
  return d
}
const Campos = () => (
  <>
    <input name="link" type="url" required placeholder="Link do produto" className="campo" />
    <div className="flex gap-2">
      <input name="preco" type="number" step="0.01" min="0" required placeholder="Preço (R$)" className="campo" />
      <input name="data" type="date" defaultValue={hoje()} aria-label="Data do preço" className="campo" />
    </div>
  </>
)

export default function Interesses({ caminho }) {
  const lista = useLista(caminho)
  const criar = (e) => {
    const { nome, ...oferta } = ler(e)
    lista.add({ nome, ofertas: [{ ...oferta, preco: +oferta.preco }] })
  }
  return (
    <div className="space-y-3">
      <form onSubmit={criar} className="cartao space-y-2">
        <input name="nome" required placeholder="Produto" className="campo" />
        <Campos />
        <button className="botao w-full">Acompanhar</button>
      </form>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {lista.itens.map((p) => {
        const ofertas = p.ofertas || [{ link: p.link || '', preco: p.preco, data: '' }]
        return (
          <div key={p.id} className="cartao space-y-2">
            <strong className="text-lg">{p.nome}</strong>
            {ofertas.map((o, n) => {
              const l = loja(o.link)
              return (
                <div key={n} className="flex items-center gap-2">
                  {l.icone && <img src={l.icone} alt="" className="size-6 rounded" />}
                  <a href={o.link || undefined} target="_blank" rel="noreferrer" className="text-blue-500">{l.nome}</a>
                  <span className="ml-auto text-right"><b>{Number(o.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</b><small className="block opacity-60">{o.data?.split('-').reverse().join('/')}</small></span>
                  <button aria-label="Remover preço" onClick={() => lista.set(p.id, { ofertas: ofertas.filter((_, x) => x !== n) })} className="opacity-50">×</button>
                </div>
              )
            })}
            <details>
              <summary className="text-blue-500">Adicionar loja ou novo preço</summary>
              <form onSubmit={(e) => { const o = ler(e); lista.set(p.id, { ofertas: [...ofertas, { ...o, preco: +o.preco }] }) }} className="mt-2 space-y-2">
                <Campos />
                <button className="botao">Salvar preço</button>
              </form>
            </details>
            <button onClick={(e) => { if (e.target.textContent === 'Confirmar') lista.del(p.id); else e.target.textContent = 'Confirmar' }} className="text-sm text-red-500">Excluir produto</button>
          </div>
        )
      })}
    </div>
  )
}
