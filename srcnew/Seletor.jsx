import { ChevronDown } from 'lucide-react';
import { useState } from 'react'

export default function Seletor({ valor, mudar, opcoes }) {
  const [aberto, setAberto] = useState(false)
  return (
    <div className="relative">
      <button type="button" aria-expanded={aberto} onClick={() => setAberto(!aberto)} className="campo flex items-center justify-between gap-2">{valor} <span className="opacity-50"><ChevronDown size={16}/> </span></button>
      {aberto && (
        <ul role="listbox" className="absolute right-0 z-30 mt-1 max-h-56 min-w-full overflow-y-auto rounded-xl bg-white p-1 whitespace-nowrap text-neutral-900 shadow-xl dark:bg-neutral-800 dark:text-white">
          {opcoes.map((o) => <li key={o}><button type="button" onClick={() => { mudar(o); setAberto(false) }} className="w-full rounded-lg px-3 py-1.5 text-left hover:bg-blue-500 hover:text-white">{o}</button></li>)}
        </ul>
      )}
    </div>
  )
}
