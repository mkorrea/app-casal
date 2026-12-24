import { useEffect, useState } from 'react'
import Mural from './Mural'
import { useLista } from './data'
import { FRASES, TEMPO_DE_CADA_FRASE } from './frases'

export default function Inicio({ uid, nome, ir }) {
  const agenda = useLista('casal/dados/agenda')
  const compras = useLista('casal/dados/compras')
  const casal = useLista('casal/dados/tarefas')
  const minhas = useLista(`usuarios/${uid}/tarefas`)
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 30000)
    return () => clearInterval(t)
  }, [])
  const n = Math.floor(agora.getTime() / TEMPO_DE_CADA_FRASE) % FRASES.length
  const h = agora.getHours()
  const hoje = agora.toLocaleDateString('sv')
  const hora = agora.toTimeString().slice(0, 5)
  const chave = (e) => `${e.data} ${e.hora || '24'}`
  const prox = agenda.itens.filter((e) => e.data > hoje || (e.data === hoje && (!e.hora || e.hora >= hora))).sort((a, b) => chave(a).localeCompare(chave(b)))[0]
  const pend = (l) => l.itens.filter((i) => !i.feito).length
  const dias = prox ? Math.round((new Date(`${prox.data}T00:00`) - new Date(`${hoje}T00:00`)) / 864e5) : 99
  const destaque = dias <= 7
  const linhas = [
    !destaque && [prox ? prox.titulo : 'Nenhum compromisso', prox ? `${prox.data.split('-').reverse().slice(0, 2).join('/')} ${prox.hora}` : '', 'casal', 'Agenda'],
    ['Compras', pend(compras), 'casal', 'Compras'],
    ['Tarefas do casal', pend(casal), 'casal', 'Tarefas'],
    ['Minhas tarefas', pend(minhas), 'pessoal', 'Tarefas'],
  ].filter(Boolean)
  return (
    <div className="flex flex-1 flex-col gap-6 pt-2">
      <div>
        <p className="text-sm opacity-50 first-letter:uppercase">{agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h2 className="text-4xl font-semibold tracking-tight">{h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}, {nome}</h2>
      </div>
      {destaque && (
        <button onClick={() => ir('casal', 'Agenda')} style={{ background: prox.cor || '#6366f1' }} className="surgir rounded-3xl p-5 text-left text-white shadow-xl hover:scale-[1.01]">
          <span className="flex items-center gap-2 text-sm font-semibold uppercase">
            {dias === 0 && <span className="size-2 animate-pulse rounded-full bg-white" />}
            {dias === 0 ? 'Hoje' : dias === 1 ? 'Amanhã' : `Em ${dias} dias`}{prox.hora && ` às ${prox.hora}`}
          </span>
          <strong className="mt-1 block text-3xl">{prox.titulo}</strong>
        </button>
      )}
      <Mural nome={nome} />
      <div className="mt-auto space-y-4">
      <blockquote key={n} className="surgir ml-auto max-w-sm text-right text-lg italic opacity-80">
        “{FRASES[n].texto}”
        {FRASES[n].autor && <footer className="mt-1 text-xs not-italic opacity-60">{FRASES[n].autor}</footer>}
      </blockquote>
      <div className="cartao divide-y divide-current/10 overflow-hidden p-0!">
        {linhas.map(([titulo, valor, a, b]) => (
          <button key={b + a} onClick={() => ir(a, b)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-blue-500/10">
            <span className="min-w-0 flex-1 truncate">{titulo}</span>
            <span className="opacity-50">{valor}</span>
            <span className="opacity-30">›</span>
          </button>
        ))}
      </div>
      </div>
    </div>
  )
}
