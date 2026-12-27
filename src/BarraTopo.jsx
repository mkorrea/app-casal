import { useEffect, useRef, useState } from 'react'
import { useLista } from './data'

const FONTES = [['agenda', 'titulo', 'casal', 'Agenda'], ['compras', 'texto', 'casal', 'Compras'], ['tarefas', 'texto', 'casal', 'Tarefas'], ['notas', 'titulo', 'casal', 'Notas'], ['filmes', 'titulo', 'cinema', 'Cinema'], ['receitas', 'nome', 'fitness', 'Receitas']]

function Fonte({ fonte: [col, campo, area, rotulo], termo, abrir }) {
  const l = useLista(`casal/dados/${col}`)
  return l.itens.filter((i) => (i[campo] || '').toLowerCase().includes(termo)).slice(0, 4).map((i) => (
    <button key={i.id} onClick={() => { localStorage.setItem(`escopo-${rotulo}`, 'casal'); abrir(area, area === 'cinema' ? undefined : rotulo) }} className="flex w-full justify-between gap-3 rounded-md px-3 py-1.5 text-left hover:bg-blue-500 hover:text-white">
      <span className="truncate">{i[campo]}</span><small className="opacity-60">{rotulo}</small>
    </button>
  ))
}

export default function BarraTopo({ areas, ir }) {
  const [termo, setTermo] = useState('')
  const [agora, setAgora] = useState(() => new Date())
  const campo = useRef(null)
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 15000)
    const tecla = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); campo.current.focus() }
      if (e.key === 'Escape') setTermo('')
    }
    window.addEventListener('keydown', tecla)
    return () => { clearInterval(t); window.removeEventListener('keydown', tecla) }
  }, [])
  const abrir = (a, b) => { ir(a, b); setTermo('') }
  return (
    <header className="menu-barra fixed inset-x-0 top-0 z-40 hidden h-8 items-center gap-1 px-4 text-[13px] md:flex">
      <img src="/icon-192.png" alt="" className="mr-1.5 size-4 rounded" />
      <b className="mr-3">MEmi Notes</b>
      {Object.entries(areas).map(([id, a]) => (
        <div key={id} className="group relative flex h-full items-center">
          <button onClick={() => ir(id)} className="rounded px-2 py-0.5 group-hover:bg-black/10 dark:group-hover:bg-white/20">{a.nome}</button>
          {a.abas.length > 1 && (
            <div className="menu invisible absolute top-full left-0 w-44 -translate-y-1 rounded-lg p-1 opacity-0 transition-all group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {a.abas.map((b) => <button key={b} onClick={(e) => { ir(id, b); e.currentTarget.blur() }} className="block w-full rounded-md px-3 py-1 text-left hover:bg-blue-500 hover:text-white">{b}</button>)}
            </div>
          )}
        </div>
      ))}
      <div className="relative ml-auto">
        <input ref={campo} value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Buscar (Ctrl+K)" aria-label="Buscar no app" className="h-6 w-64 rounded-md bg-black/10 px-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-white/15" />
        {termo.trim() && (
          <div className="menu absolute top-8 right-0 max-h-96 w-80 overflow-y-auto rounded-xl p-1">
            {FONTES.map((f) => <Fonte key={f[0]} fonte={f} termo={termo.trim().toLowerCase()} abrir={abrir} />)}
          </div>
        )}
      </div>
      <span className="ml-3">{agora.toLocaleString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
    </header>
  )
}
