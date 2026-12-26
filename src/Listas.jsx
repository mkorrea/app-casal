import { useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'

// entende listas coladas do WhatsApp ou do app de notas
const ler = (t) => t.split('\n')
  .map((l) => l.replace(/^\[[^\]]*\]\s*[^:]+:\s*/, '').replace(/^\s*(?:[-*•▪✅☐]|\[ ?x?\]|\d+[.)])\s*/i, '').trim())
  .filter(Boolean)
  .map((l) => {
    const m = l.match(/^(\d{1,2})\s*(?:x|un\.?)?\s+(?!(?:g|kg|ml|l)\b)(.+)$/i)
    return { texto: m ? m[2] : l, qtd: m ? +m[1] : 1 }
  })
const limpo = (i) => ({ texto: i.texto, qtd: i.qtd || 1, categoria: i.categoria || '' })

export default function Listas({ compras, pessoal }) {
  const salvas = useLista(pessoal ? `usuarios/${auth.currentUser.uid}/listas` : 'casal/dados/listas')
  const [aberto, setAberto] = useState('')
  const [texto, setTexto] = useState('')
  const [nome, setNome] = useState('')
  const feitos = compras.itens.filter((i) => i.feito)
  const usar = (itens) => itens.forEach((i) => compras.add({ ...limpo(i), feito: false }))
  const guardar = (n, itens) => salvas.add({ nome: n, itens: itens.map(limpo) })
  const finalizar = async () => {
    await guardar(`Compra de ${new Date().toLocaleDateString('pt-BR')}`, feitos)
    feitos.forEach((i) => compras.del(i.id))
  }
  const aba = (id, t) => <button onClick={() => setAberto(aberto === id ? '' : id)} className={`cartao !py-2 text-sm ${aberto === id ? 'text-blue-500' : ''}`}>{t}</button>
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {aba('colar', 'Colar lista')}
        {aba('salvas', `Listas salvas (${salvas.itens.length})`)}
        {!!feitos.length && <button onClick={finalizar} className="botao ml-auto">Finalizar compra</button>}
      </div>
      {aberto === 'colar' && (
        <div className="cartao space-y-2">
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={5} placeholder={'Um item por linha:\n2 leite\narroz\n- café'} className="campo" />
          <button disabled={!ler(texto).length} onClick={() => { usar(ler(texto)); setTexto(''); setAberto('') }} className="botao w-full disabled:opacity-40">Adicionar {ler(texto).length} itens</button>
        </div>
      )}
      {aberto === 'salvas' && (
        <div className="cartao space-y-2">
          <div className="flex gap-2">
            <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome (ex.: Feira do mês)" className="campo" />
            <button disabled={!nome.trim() || !compras.itens.length} onClick={() => { guardar(nome.trim(), compras.itens); setNome('') }} className="botao shrink-0 disabled:opacity-40">Salvar atual</button>
          </div>
          {salvas.itens.slice().reverse().map((l) => (
            <details key={l.id} className="rounded-xl bg-black/5 p-2 dark:bg-white/10">
              <summary>{l.nome} <small className="opacity-60">({l.itens.length})</small></summary>
              <p className="my-2 text-sm opacity-70">{l.itens.map((i) => `${i.qtd}× ${i.texto}`).join(', ')}</p>
              <div className="flex justify-between">
                <button onClick={() => { usar(l.itens); setAberto('') }} className="font-semibold text-blue-500">Repetir compra</button>
                <button onClick={() => salvas.del(l.id)} className="text-red-500">Excluir</button>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
