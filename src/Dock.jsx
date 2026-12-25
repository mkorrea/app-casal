const ampliar = (e) => e.currentTarget.querySelectorAll('[data-icone]').forEach((el) => {
  const r = el.getBoundingClientRect()
  const perto = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 130)
  el.style.width = el.style.height = `${48 + 28 * perto}px`
})
const soltar = (e) => e.currentTarget.querySelectorAll('[data-icone]').forEach((el) => { el.style.width = el.style.height = '' })

export default function Dock({ areas, area, ir }) {
  return (
    <nav onMouseMove={ampliar} onMouseLeave={soltar} className="dock fixed bottom-2 left-1/2 z-30 hidden -translate-x-1/2 h-[68px] items-end gap-2 rounded-[22px] px-2 pb-1 md:flex">
      {Object.entries(areas).map(([id, a]) => (
        <div key={id} className="group relative flex flex-col items-center">
          <div className="invisible absolute bottom-full pb-3 opacity-0 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            <div className="menu w-max min-w-32 p-1 text-sm">
              <b className="block px-3 py-1 text-center">{a.nome}</b>
              {a.abas.length > 1 && a.abas.map((b) => <button key={b} onClick={() => ir(id, b)} className="block w-full rounded-md px-3 py-1 text-left hover:bg-blue-500 hover:text-white">{b}</button>)}
            </div>
          </div>
          <button data-icone aria-label={a.nome} onClick={() => ir(id)} className={`grid size-[48px] shrink-0 place-items-center rounded-[28%] bg-gradient-to-b text-white shadow-md ${a.cor || 'from-indigo-400 to-violet-600'}`}>
            <svg viewBox="0 0 24 24" className="size-1/2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={a.icone} /></svg>
          </button>
          {!!a.selo && <span className="pointer-events-none absolute -top-1 -right-1 rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">{a.selo}</span>}
          <span className={`mt-0.5 size-1 rounded-full bg-current ${area === id ? '' : 'opacity-0'}`} />
        </div>
      ))}
    </nav>
  )
}
