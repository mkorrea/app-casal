export default function Perfil({ foto, nome, email, aviso, meu, ajustes, sair }) {
  const item = 'w-full rounded-md px-2 py-1 text-left hover:bg-blue-500 hover:text-white'
  return (
    <div tabIndex={0} className="group relative outline-none">
      {!!aviso && <span className="absolute -top-0.5 -right-0.5 z-10 size-3 rounded-full bg-red-500 ring-2 ring-white" />}
      <img src={foto} alt="Sua foto" referrerPolicy="no-referrer" className="size-10 rounded-full object-cover ring-2 ring-white/60 transition duration-300 group-focus-within:ring-blue-500 group-hover:scale-110 group-hover:ring-blue-500" />
      <div className="invisible absolute top-full right-0 z-30 origin-top-right scale-75 pt-3 opacity-0 transition-all duration-300 ease-[cubic-bezier(.2,1.3,.4,1)] group-focus-within:visible group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:visible group-hover:scale-100 group-hover:opacity-100">
        <div className="menu w-60 rounded-2xl p-2 text-sm">
          <div className="flex items-center gap-3 p-2">
            <img src={foto} alt="" referrerPolicy="no-referrer" className="size-12 rounded-full object-cover" />
            <div className="min-w-0"><b className="block truncate">{nome}</b><span className="block truncate text-xs opacity-60">{email}</span></div>
          </div>
          <div className="border-t border-current/10 pt-1">
            <button onClick={meu} className={item}>Meu perfil{aviso ? ` (${aviso} novo${aviso > 1 ? 's' : ''})` : ''}</button>
            <button onClick={ajustes} className={item}>Ajustes…</button>
            <button onClick={sair} className={item}>Sair da conta</button>
          </div>
        </div>
      </div>
    </div>
  )
}
