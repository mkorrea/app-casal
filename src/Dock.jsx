const ampliar = (e) => e.currentTarget.querySelectorAll('[data-icone]').forEach((el) => {
  const r = el.getBoundingClientRect()
  const perto = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 250)
  el.style.width = el.style.height = `${52 + 32 * perto}px`
})
const soltar = (e) => e.currentTarget.querySelectorAll('[data-icone]').forEach((el) => { el.style.width = el.style.height = '' })

// ícones próprios no estilo Liquid Glass: [cor de cima, cor de baixo, desenho(vidro, id)]
const ICONES = {
  inicio: ['#7fd0ff', '#2f63f5', (v) => <><path d="M32 12 11 30c-2 2-1 5 2 5h3v13c0 3 2 5 5 5h22c3 0 5-2 5-5V35h3c3 0 4-3 2-5Z" fill={v} /><rect x="26.5" y="38" width="11" height="15" rx="3" fill="#3f7df6" opacity=".75" /></>],
  casal: ['#ff8fa8', '#f0245c', (v) => <><path d="M25 45S9 36 9 25a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 11-16 20-16 20Z" fill={v} opacity=".75" /><path d="M39 53S23 44 23 33a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 11-16 20-16 20Z" fill={v} stroke="#fff" strokeWidth="1" /></>],
  pessoal: ['#ffffff', '#e9eaf0', () => <>{[['#0a84ff', 18], ['#ff453a', 32], ['#ff9f0a', 46]].map(([c, y]) => <g key={y}><circle cx="17" cy={y} r="5.5" fill="none" stroke={c} strokeWidth="1.6" /><circle cx="17" cy={y} r="3.4" fill={c} /><rect x="27" y={y - 1.5} width="27" height="3" rx="1.5" fill="#c3c5cd" /></g>)}</>],
  fitness: ['#9af27c', '#2fbd45', (v) => <g fill={v}><rect x="8" y="26" width="7" height="12" rx="3.5" /><rect x="14" y="18" width="10" height="28" rx="5" /><rect x="22" y="29" width="20" height="6" /><rect x="40" y="18" width="10" height="28" rx="5" /><rect x="49" y="26" width="7" height="12" rx="3.5" /></g>],
  cinema: ['#55586a', '#15161d', (v) => <><rect x="11" y="27" width="42" height="26" rx="7" fill={v} /><g transform="rotate(-10 12 24)"><rect x="11" y="14" width="42" height="11" rx="4" fill={v} /><path d="m19 14 8 11h-7l-8-11Zm17 0 8 11h-7l-8-11Z" fill="#2a2c37" /></g><path d="M27 33.5v13c0 1.5 1 2 2.300 1.200l10-6.500c1-.7 1-1.700 0-2.400l-10-6.500c-1.300-.8-2.300-.3-2.300 1.200Z" fill="#ff9f0a" /></>],
  perfil: ['#e4e1d2', '#bdb9a6', (v, id) => <><clipPath id={`${id}-c`}><circle cx="32" cy="32" r="22" /></clipPath><circle cx="32" cy="32" r="22" fill={v} /><g fill="#8b8877" clipPath={`url(#${id}-c)`}><circle cx="32" cy="26" r="9" /><ellipse cx="32" cy="52" rx="18" ry="14" /></g></>],
  ajustes: ['#f4f5f8', '#aeb2bd', () => <g fill="none" stroke="#4a4d57"><circle cx="32" cy="32" r="21" strokeWidth="4" strokeDasharray="3.3 3.296" /><circle cx="32" cy="32" r="18" strokeWidth="4" /><circle cx="32" cy="32" r="9.5" strokeWidth="2.5" stroke="#747884" /><path d="M32 32V15M32 32l14.7 8.5M32 32l-14.7 8.5" strokeWidth="3" /><circle cx="32" cy="32" r="3.5" fill="#4a4d57" stroke="none" /></g>],
}

function Icone({ id }) {
  const [cima, baixo, desenho] = ICONES[id] || ICONES.inicio
  const k = `dock-${id}`
  const forma = { x: 2, y: 2, width: 60, height: 60, rx: 14.5 }
  return (
    <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
      <defs>
        <linearGradient id={k} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cima} /><stop offset="1" stopColor={baixo} /></linearGradient>
        <linearGradient id={`${k}-v`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity=".72" /></linearGradient>
        <linearGradient id={`${k}-b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#fff" stopOpacity=".15" /><stop offset=".65" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#fff" stopOpacity=".85" /></linearGradient>
        <radialGradient id={`${k}-l`} cx=".5" cy="0" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect {...forma} fill={`url(#${k})`} />
      <rect {...forma} fill={`url(#${k}-l)`} />
      <g style={{ filter: 'drop-shadow(0 2px 2px rgb(0 0 0 / .22))' }}>{desenho(`url(#${k}-v)`, k)}</g>
      <rect x="2.6" y="2.6" width="58.8" height="58.8" rx="14" fill="none" stroke={`url(#${k}-b)`} strokeWidth="1.2" />
    </svg>
  )
}

// vidro do Dock (em style para valer sobre o CSS antigo)
const VIDRO = {
  height: 72, borderRadius: 28, gap: 10, padding: '0 12px 3px',
  background: 'linear-gradient(rgb(255 255 255 / .2), rgb(255 255 255 / .1))',
  backdropFilter: 'blur(18px) saturate(180%)', WebkitBackdropFilter: 'blur(18px) saturate(180%)',
  boxShadow: 'inset 0 1px .5px rgb(255 255 255 / .55), inset 0 -1px .5px rgb(255 255 255 / .25), inset 0 0 0 .5px rgb(255 255 255 / .35), 0 10px 30px rgb(0 0 0 / .25)',
}

export default function Dock({ areas, area, ir }) {
  return (
    <nav style={VIDRO} onMouseMove={ampliar} onMouseLeave={soltar} className="dock fixed bottom-2 left-1/2 z-30 hidden -translate-x-1/2 items-end md:flex">
      {Object.entries(areas).map(([id, a]) => (
        <div key={id} className="group relative flex flex-col items-center">
          <div className="invisible absolute bottom-full pb-3 opacity-0 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            <div className="menu w-max min-w-32 p-1 text-sm">
              <b className="block px-3 py-1 text-center">{a.nome}</b>
              {a.abas.length > 1 && a.abas.map((b) => <button key={b} onClick={() => ir(id, b)} className="block w-full rounded-md px-3 py-1 text-left hover:bg-blue-500 hover:text-white">{b}</button>)}
            </div>
          </div>
          <button data-icone style={{ borderRadius: '24%', boxShadow: 'none' }} aria-label={a.nome} onClick={() => ir(id)} className="size-[52px] shrink-0 drop-shadow-md active:brightness-75">
            <Icone id={id} />
          </button>
          {!!a.selo && <span className="pointer-events-none absolute -top-1 -right-1 rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">{a.selo}</span>}
          <span className={`mt-1 size-1 rounded-full bg-current ${area === id ? '' : 'opacity-0'}`} />
        </div>
      ))}
    </nav>
  )
}
