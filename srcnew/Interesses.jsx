import { useState } from 'react'
import { useLista } from './data'
import { Folha } from './Fitness'

const LOJAS = { amazon: 'Amazon', amzn: 'Amazon', mercadolivre: 'Mercado Livre', shopee: 'Shopee', magazineluiza: 'Magalu', magalu: 'Magalu', americanas: 'Americanas', casasbahia: 'Casas Bahia', aliexpress: 'AliExpress', shein: 'Shein', kabum: 'KaBuM!' }

function loja(link) {
  try {
    const host = new URL(link).hostname
    const chave = Object.keys(LOJAS).find((k) => host.split('.').some((p) => p === k))
    return { nome: LOJAS[chave] || host.replace('www.', ''), icone: `https://www.google.com/s2/favicons?domain=${host}&sz=64` }
  } catch { return { nome: 'Sem link' } }
}

const hoje = () => new Date().toLocaleDateString('sv')
const reais = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const ofertasDe = (p) => p.ofertas || (p.link || p.preco ? [{ link: p.link || '', preco: p.preco }] : [])
const temPreco = (o) => o.preco != null && o.preco !== ''
const menor = (ofertas) => ofertas.filter(temPreco).sort((a, b) => a.preco - b.preco)[0]
const oferta = ({ link, preco }) => link || preco ? { link, preco: preco ? +preco : null, data: preco ? hoje() : '' } : null
const Campos = () => (
  <div className="grid gap-2 sm:grid-cols-[1fr_9rem]">
    <input name="link" type="url" placeholder="Link (opcional)" aria-label="Link" className="campo" />
    <input name="preco" type="number" step="0.01" min="0" placeholder="Preço (opcional)" aria-label="Preço" className="campo" />
  </div>
)

export default function Interesses({ caminho }) {
  const lista = useLista(caminho)
  const [nome, setNome] = useState('')
  const [aberto, setAberto] = useState(null)
  const [confirma, setConfirma] = useState(false)
  const item = lista.itens.find((p) => p.id === aberto)
  const falhou = (e) => alert(`Não foi possível salvar: ${e.code}`)
  const criar = (e) => {
    e.preventDefault()
    if (!nome.trim()) return
    const o = oferta(Object.fromEntries(new FormData(e.target)))
    lista.add({ nome: nome.trim(), ofertas: o ? [o] : [] }).catch(falhou)
    setNome('')
  }
  const adicionar = (e) => {
    e.preventDefault()
    const o = oferta(Object.fromEntries(new FormData(e.target)))
    if (!o) return
    lista.set(item.id, { ofertas: [...ofertasDe(item), o] }).catch(falhou)
    e.target.reset()
  }
  return (
    <div className="space-y-5">
      <form onSubmit={criar} className="space-y-2">
        <div className="flex gap-2">
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="O que você quer ganhar ou comprar?" aria-label="Novo interesse" className="campo !rounded-full" />
          <button disabled={!nome.trim()} className="botao shrink-0 disabled:opacity-40">Adicionar</button>
        </div>
        {nome.trim() && <Campos />}
      </form>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {!lista.itens.length && <p className="py-10 text-center opacity-50">Sua lista de desejos está vazia. Escreva o primeiro acima.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[...lista.itens].reverse().map((p) => {
          const ofertas = ofertasDe(p)
          const melhor = menor(ofertas)
          const icone = loja(ofertas.find((o) => o.link)?.link).icone
          const tom = [...(p.nome || '')].reduce((t, c) => t + c.charCodeAt(0) * 7, 0) % 360
          return (
            <button key={p.id} onClick={() => { setAberto(p.id); setConfirma(false) }} className="cartao flex flex-col overflow-hidden p-0! text-left">
              <span className="grid aspect-[4/3] w-full place-items-center text-5xl font-semibold" style={{ background: `hsl(${tom} 70% 55% / .2)` }}>
                {icone ? <img src={icone} alt="" className="size-12 rounded-xl" /> : p.nome?.[0]?.toUpperCase()}
              </span>
              <span className="block p-3">
                <strong className="line-clamp-2 break-words">{p.nome}</strong>
                <span className="block text-sm opacity-60">{melhor ? reais(melhor.preco) : 'Sem preço'}{ofertas.length > 1 && `, ${ofertas.length} opções`}</span>
              </span>
            </button>
          )
        })}
      </div>
      {item && (
        <Folha fechar={() => setAberto(null)}>
          <div className="clear-both space-y-3 pt-3">
            <input key={item.id} defaultValue={item.nome} aria-label="Nome" className="campo font-semibold" onBlur={(e) => e.target.value.trim() && lista.set(item.id, { nome: e.target.value.trim() }).catch(falhou)} />
            {ofertasDe(item).map((o, n) => (
              <div key={n} className="cartao flex items-center gap-2">
                {o.link ? <a href={o.link} target="_blank" rel="noreferrer" className="truncate text-blue-500">{loja(o.link).nome}</a> : <span className="opacity-60">Sem link</span>}
                <b className="ml-auto">{temPreco(o) ? reais(o.preco) : ''}</b>
                <button aria-label="Remover opção" onClick={() => lista.set(item.id, { ofertas: ofertasDe(item).filter((_, x) => x !== n) }).catch(falhou)} className="size-8 opacity-50">×</button>
              </div>
            ))}
            <form onSubmit={adicionar} className="space-y-2">
              <Campos />
              <button className="botao w-full">Salvar link ou preço</button>
            </form>
            <button onClick={() => { if (!confirma) return setConfirma(true); lista.del(item.id).catch(falhou); setAberto(null) }} className="w-full text-red-500">{confirma ? 'Toque de novo para excluir' : 'Excluir interesse'}</button>
          </div>
        </Folha>
      )}
    </div>
  )
}
