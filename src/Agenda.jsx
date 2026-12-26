import { useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'

const CORES = ['#6366f1', '#ef4444', '#f59e0b', '#22c55e', '#0ea5e9', '#ec4899']
const iso = (d) => d.toLocaleDateString('sv')
const lembrete = (ev) => {
  const dia = ev.data.replaceAll('-', '')
  const fim = new Date(ev.data + 'T12:00')
  fim.setDate(fim.getDate() + 1)
  const datas = ev.hora ? `${dia}T${ev.hora.replace(':', '')}00/${dia}T${ev.hora.replace(':', '')}00` : `${dia}/${iso(fim).replaceAll('-', '')}`
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.titulo)}&dates=${datas}`
}

export function Agenda({ caminho }) {
  const lista = useLista(caminho)
  const contas = useLista('casal/dados/contas')
  const tarefasCasal = useLista('casal/dados/tarefas')
  const tarefasMinhas = useLista(`usuarios/${auth.currentUser.uid}/tarefas`)
  // tarefas com data entram no calendário sem serem copiadas: mudou a tarefa, muda aqui
  const comData = (l, tarefa) => l.itens.filter((t) => t.data).map((t) => ({ id: `${tarefa}-${t.id}`, data: t.data, titulo: `${t.feito ? '✓ ' : ''}${t.texto}`, hora: t.hora || '', cor: '#8b5cf6', tarefa }))
  const todos = [...comData(tarefasCasal, 'Tarefa do casal'), ...comData(tarefasMinhas, 'Minha tarefa'), ...lista.itens, ...contas.itens.map((c) => ({ id: `conta-${c.id}`, data: c.vencimento, titulo: `${c.paga ? '✓ ' : ''}${c.nome}`, hora: '', cor: '#14b8a6', conta: true }))]
  const hoje = iso(new Date())
  const [dia, setDia] = useState(hoje)
  const [mes, setMes] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [cor, setCor] = useState(CORES[0])
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
  const mudar = (n) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1))
  const eventos = (d) => todos.filter((e) => e.data === d).sort((a, b) => a.hora.localeCompare(b.hora))
  const salvar = (e) => {
    e.preventDefault()
    lista.add({ ...Object.fromEntries(new FormData(e.target)), data: dia, cor })
    e.target.reset()
  }
  return (
    <div className="space-y-4">
      <div className="cartao">
        <div className="mb-2 flex items-center justify-between">
          <button aria-label="Mês anterior" onClick={() => mudar(-1)} className="px-3 text-2xl text-indigo-500">‹</button>
          <strong className="first-letter:uppercase">{mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</strong>
          <button aria-label="Próximo mês" onClick={() => mudar(1)} className="px-3 text-2xl text-indigo-500">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {[...'DSTQQSS'].map((l, i) => <span key={i} className="opacity-50">{l}</span>)}
          {Array.from({ length: mes.getDay() }, (_, i) => <span key={'v' + i} />)}
          {Array.from({ length: total }, (_, i) => {
            const d = iso(new Date(mes.getFullYear(), mes.getMonth(), i + 1))
            const evs = eventos(d)
            return (
              <div key={d} className="group relative min-w-0">
                <button onClick={() => setDia(d)} className={`flex h-16 w-full flex-col gap-0.5 rounded-lg p-0.5 hover:bg-indigo-500/10 ${d === dia ? 'ring-2 ring-indigo-500' : ''}`}>
                  <span className={`mx-auto ${d === hoje ? 'font-bold text-indigo-500' : ''}`}>{i + 1}</span>
                  {evs.slice(0, 2).map((e) => <span key={e.id} style={{ background: e.cor || CORES[0] }} className="w-full truncate rounded px-0.5 text-[10px] text-white">{e.titulo}</span>)}
                  {evs.length > 2 && <span className="text-[9px]">+{evs.length - 2}</span>}
                </button>
                {!!evs.length && (
                  <div className={`pointer-events-none absolute top-full z-20 hidden w-52 space-y-2 rounded-2xl bg-white p-3 text-left text-neutral-900 shadow-2xl group-hover:block dark:bg-neutral-800 dark:text-white ${(mes.getDay() + i) % 7 < 4 ? 'left-0' : 'right-0'}`}>
                    <b>{d.split('-').reverse().join('/')}</b>
                    {evs.map((e) => <p key={e.id} style={{ borderColor: e.cor || CORES[0] }} className="border-l-4 pl-2">{e.titulo}<small className="block opacity-60">{e.hora || 'Dia inteiro'}</small></p>)}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <form onSubmit={salvar} className="cartao space-y-2">
        <input name="titulo" required placeholder="Compromisso ou lembrete" className="campo" />
        <input name="hora" type="time" aria-label="Horário" className="campo" />
        <div className="flex gap-3">
          {CORES.map((c) => <button type="button" key={c} aria-label={`Cor ${c}`} aria-pressed={cor === c} onClick={() => setCor(c)} style={{ background: c }} className={`size-8 rounded-full hover:scale-110 ${cor === c ? 'ring-4 ring-black/25 dark:ring-white/40' : ''}`} />)}
        </div>
        <button className="botao w-full">Adicionar em {dia.split('-').reverse().join('/')}</button>
      </form>
      {!eventos(dia).length && <p className="text-center opacity-60">Nada marcado neste dia.</p>}
      {eventos(dia).map((ev) => (
        <div key={ev.id} style={{ borderColor: ev.cor || CORES[0] }} className="cartao flex items-center gap-3 border-l-8">
          <span><b>{ev.titulo}</b><small className="block opacity-60">{ev.hora || 'Dia inteiro'}</small></span>
          {ev.conta || ev.tarefa ? <small className="ml-auto shrink-0 opacity-60">{ev.tarefa || 'Conta'}</small> : <><a href={lembrete(ev)} target="_blank" rel="noreferrer" className="ml-auto text-sm text-blue-500">Lembrar no Google Agenda</a>
          <button aria-label="Apagar" onClick={() => lista.del(ev.id)} className="opacity-50">×</button></>}
        </div>
      ))}
    </div>
  )
}
