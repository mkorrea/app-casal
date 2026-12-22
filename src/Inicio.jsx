import { useEffect, useState } from 'react'
import { useLista } from './data'

const FRASES = ['Um passo de cada vez também é avançar.', 'Juntos, a lista fica menor.', 'Comece pequeno, mas comece hoje.', 'Cuidar da rotina é cuidar um do outro.', 'Feito com calma ainda é feito.', 'Hoje é um bom dia para marcar algo a dois.', 'Constância vale mais que pressa.', 'Celebrem as pequenas vitórias.']

export default function Inicio({ uid, nome, ir }) {
  const agenda = useLista('casal/dados/agenda')
  const compras = useLista('casal/dados/compras')
  const casal = useLista('casal/dados/tarefas')
  const minhas = useLista(`usuarios/${uid}/tarefas`)
  const [frase, setFrase] = useState(() => Math.floor(Math.random() * FRASES.length))
  useEffect(() => {
    const t = setInterval(() => setFrase((f) => (f + 1 + Math.floor(Math.random() * (FRASES.length - 1))) % FRASES.length), 20000)
    return () => clearInterval(t)
  }, [])
  const agora = new Date()
  const h = agora.getHours()
  const hoje = agora.toLocaleDateString('sv')
  const hora = agora.toTimeString().slice(0, 5)
  const chave = (e) => `${e.data} ${e.hora || '24'}`
  const prox = agenda.itens.filter((e) => e.data > hoje || (e.data === hoje && (!e.hora || e.hora >= hora))).sort((a, b) => chave(a).localeCompare(chave(b)))[0]
  const pend = (l) => l.itens.filter((i) => !i.feito).length
  return (
    <div className="space-y-3">
      <h2 className="text-3xl font-bold">{h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}, {nome}</h2>
      <p className="opacity-60">{agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <section key={frase} className="rounded-2xl bg-linear-to-r from-indigo-500 to-pink-500 p-4 text-lg font-medium text-white">{FRASES[frase]}</section>
      <button onClick={() => ir('casal', 'Agenda')} className="cartao block w-full border-l-4 border-indigo-500 text-left">
        <span className="text-sm opacity-60">Próximo compromisso</span>
        <strong className="block text-xl">{prox ? prox.titulo : 'Nada marcado'}</strong>
        {prox && `${prox.data.split('-').reverse().join('/')} ${prox.hora}`}
      </button>
      <div className="grid grid-cols-3 gap-3">
        {[['Compras', pend(compras), 'casal', 'Compras'], ['Tarefas do casal', pend(casal), 'casal', 'Tarefas'], ['Minhas tarefas', pend(minhas), 'pessoal', 'Tarefas']].map(([t, n, a, b]) => (
          <button key={t} onClick={() => ir(a, b)} className="cartao text-left hover:-translate-y-1"><strong className="block text-3xl">{n}</strong><span className="text-sm opacity-60">{t}</span></button>
        ))}
      </div>
    </div>
  )
}
