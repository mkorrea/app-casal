import { useEffect, useState } from 'react'
import { useLista } from './data'
import { FRASES, TEMPO_DE_CADA_FRASE } from './frases'

// mesmos nomes e cores dos blocos antigos das Tarefas
const ANTIGOS = { todo: { nome: 'A fazer', cor: '#0a84ff' }, doing: { nome: 'Fazendo', cor: '#ff9f0a' }, done: { nome: 'Feito', cor: '#30d158' } }

export default function Inicio({ uid, nome, ir }) {
  const agenda = useLista('casal/dados/agenda')
  const compras = useLista('casal/dados/compras')
  const casal = useLista('casal/dados/tarefas')
  const minhas = useLista(`usuarios/${uid}/tarefas`)
  const blocosCasal = useLista('casal/dados/tarefas-colunas')
  const meusBlocos = useLista(`usuarios/${uid}/tarefas-colunas`)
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
  // tarefas pendentes que vencem em até 2 dias (ou já atrasadas)
  const limite = new Date(agora.getTime() + 2 * 864e5).toLocaleDateString('sv')
  const lembretes = [...casal.itens.map((t) => ({ ...t, area: 'casal' })), ...minhas.itens.map((t) => ({ ...t, area: 'pessoal' }))]
    .filter((t) => !t.feito && t.data && t.data <= limite)
    .sort((a, b) => chave(a).localeCompare(chave(b)))
  const quando = (d) => {
    const faltam = Math.round((new Date(`${d}T00:00`) - new Date(`${hoje}T00:00`)) / 864e5)
    return faltam < 0 ? 'Atrasada' : faltam === 0 ? 'Hoje' : faltam === 1 ? 'Amanhã' : 'Em 2 dias'
  }
  const grupos = {}
  lembretes.forEach((t) => {
    const blocos = (t.area === 'casal' ? blocosCasal : meusBlocos).itens
    const proprio = blocos.find((b) => b.id === t.coluna)
    const id = proprio || ANTIGOS[t.coluna] ? t.coluna : 'todo'
    const bloco = { ...ANTIGOS[id], ...blocos.find((b) => b.id === id) }
    grupos[`${t.area}-${id}`] ||= { ...bloco, area: t.area, tarefas: [] }
    grupos[`${t.area}-${id}`].tarefas.push(t)
  })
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
      {Object.entries(grupos).map(([chaveGrupo, g]) => (
        <section key={chaveGrupo} className="cartao py-3!">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <span style={{ background: g.cor }} className="size-2.5 shrink-0 rounded-full" />
            <span className="min-w-0 truncate">{g.nome}</span>
            <small className="ml-auto shrink-0 font-normal opacity-50">{g.area === 'casal' ? 'Casal' : 'Pessoal'}</small>
          </h3>
          {g.tarefas.slice(0, 3).map((t) => (
            <button key={t.id} onClick={() => ir(t.area, 'Tarefas')} className="flex w-full items-center gap-2 py-1 pl-4.5 text-left text-sm">
              <span className="min-w-0 flex-1 truncate">{t.texto}</span>
              <span className={`shrink-0 ${t.data < hoje ? 'text-red-500' : 'opacity-60'}`}>{quando(t.data)}{t.hora && `, ${t.hora}`}</span>
            </button>
          ))}
          {g.tarefas.length > 3 && <small className="block pl-4.5 opacity-50">e mais {g.tarefas.length - 3}</small>}
        </section>
      ))}
      {destaque && (
        <button onClick={() => ir('casal', 'Agenda')} style={{ background: prox.cor || '#6366f1' }} className="surgir rounded-3xl p-5 text-left text-white shadow-xl hover:scale-[1.01]">
          <span className="flex items-center gap-2 text-sm font-semibold uppercase">
            {dias === 0 && <span className="size-2 animate-pulse rounded-full bg-white" />}
            {dias === 0 ? 'Hoje' : dias === 1 ? 'Amanhã' : `Em ${dias} dias`}{prox.hora && ` às ${prox.hora}`}
          </span>
          <strong className="mt-1 block text-3xl">{prox.titulo}</strong>
        </button>
      )}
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