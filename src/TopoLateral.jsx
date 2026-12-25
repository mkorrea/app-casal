import { useLista } from './data'
import { auth } from './firebase'

export default function TopoLateral({ abrirPerfil }) {
  const perfis = useLista('casal/dados/perfis')
  const eu = auth.currentUser
  const perfil = perfis.itens.find((p) => p.id === eu.uid)
  const buscar = () => document.querySelector('[aria-label="Buscar no app"]')?.focus()
  return (
    <div className="mb-3 hidden space-y-3 md:block">
      <button onClick={buscar} className="topo w-full rounded-full border border-black/10 bg-black/5 px-3 py-1.5 text-left text-[13px] opacity-70 dark:border-white/10 dark:bg-white/10">⌕ Buscar</button>
      <button onClick={abrirPerfil} className="topo flex w-full items-center gap-2.5 rounded-xl px-1 py-1 text-left hover:bg-black/5 dark:hover:bg-white/10">
        <img src={perfil?.foto || eu.photoURL} alt="" referrerPolicy="no-referrer" className="size-10 rounded-full object-cover" />
        <span className="min-w-0"><b className="block truncate text-[13px]">{perfil?.nome || eu.displayName}</b><small className="block opacity-60">Conta MEmi</small></span>
      </button>
    </div>
  )
}
