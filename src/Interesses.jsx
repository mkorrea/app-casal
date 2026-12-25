import { useState } from 'react'
import { useLista } from './data'
import { Folha } from './Fitness'

const site = (link) => { try { return new URL(link).hostname.replace('www.', '') } catch { return '' } }
const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const ofertasDe = (p) => p.ofertas || (p.link || p.preco ? [{ link: p.link || '', preco: p.preco, data: '' }] : [])
const temPreco = (o) => o.preco !== '' && o.preco != null

const Icone = ({ link }) => site(link) ? <img src={`https://www.google.com/s2/favicons?domain=${site(link)}&sz=64`} alt={site(link)} className="size-5 rounded" /> : null

export default function Interesses({ caminho }) {
  const lista = useLista(caminho)
  const [aberto, setAberto] = useState(null)
  const [apagar, setApagar] = useState(false)
  const item = lista.itens.find((p) => p.id === aberto)
  const ofertas = item ? ofertasDe(item) : []
  const criar = (e) => {
    e.preventDefault()
    const nome = e.target.nome.value.trim()
    if (nome) lista.add({ nome, ofertas: [] })
    e.target.reset()
  }
  const incluir = (e) => {
    e.preventDefault()
    const { link, preco } = Object.fromEntries(new FormData(e.target))
    if (!link && preco === '') return
    lista.set(item.id, { ofertas: [...ofertas, { link, preco: preco === '' ? '' : +preco, data: new Date().toLocaleDateString('sv') }] })
    e.target.reset()
  }
  return (
    <div className="space-y-4">
      <form onSubmit={criar} className="flex gap-2">
        <input name="nome" placeholder="O que você quer?" aria-label="Nome do produto" className="campo !rounded-full" />
        <button className="botao shrink-0">Adicionar</button>
      </form>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      {!lista.itens.length && <p className="py-8 text-center opacity-50">Sua lista de desejos está vazia.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {lista.itens.map((p) => {
          const os = ofertasDe(p)
          const precos = os.filter(temPreco).map((o) => +o.preco)
          return (
            <button key={p.id} onClick={() => { setAberto(p.id); setApagar(false) }} className="cartao flex min-h-36 flex-col justify-between gap-3 text-left">
              <b className="leading-tight wrap-break-word">{p.nome}</b>
              <span>
                <span className="block text-2xl font-semibold tracking-tight">{precos.length ? brl(Math.min(...precos)) : '—'}</span>
                <span className="mt-1 flex h-5 items-center gap-1">{os.map((o, n) => <Icone key={n} link={o.link} />)}</span>
              </span>
            </button>
          )
        })}
      </div>
      {item && (
        <Folha fechar={() => setAberto(null)}>
          <div className="clear-both space-y-3 pt-3">
            <input key={item.id} defaultValue={item.nome} aria-label="Nome" onBlur={(e) => e.target.value.trim() && lista.set(item.id, { nome: e.target.value.trim() })} className="w-full bg-transparent text-2xl font-semibold outline-none" />
            {ofertas.map((o, n) => (
              <div key={n} className="cartao flex items-center gap-2">
                <Icone link={o.link} />
                {o.link ? <a href={o.link} target="_blank" rel="noreferrer" className="truncate text-blue-500">{site(o.link) || 'Abrir'}</a> : <span className="opacity-60">Sem link</span>}
                <span className="ml-auto text-right"><b>{temPreco(o) ? brl(o.preco) : '—'}</b><small className="block opacity-50">{o.data?.split('-').reverse().join('/')}</small></span>
                <button aria-label="Remover" onClick={() => lista.set(item.id, { ofertas: ofertas.filter((_, x) => x !== n) })} className="opacity-40">×</button>
              </div>
            ))}
            <form onSubmit={incluir} className="space-y-2">
              <input name="link" type="url" placeholder="Link (opcional)" className="campo" />
              <div className="flex gap-2">
                <input name="preco" type="number" step="0.01" min="0" placeholder="Preço (opcional)" className="campo" />
                <button className="botao shrink-0">Incluir</button>
              </div>
            </form>
            <button onClick={() => { if (!apagar) return setApagar(true); lista.del(item.id); setAberto(null) }} className="w-full text-red-500">{apagar ? 'Toque de novo para excluir' : 'Excluir interesse'}</button>
          </div>
        </Folha>
      )}
    </div>
  )
}
