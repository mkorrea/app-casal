import { Fragment, useSyncExternalStore } from 'react'

const ampliar = (e) => e.currentTarget.querySelectorAll('[data-icone]').forEach((el) => {
  const r = el.getBoundingClientRect()
  const perto = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 200)
  el.style.width = el.style.height = `${52 + 28 * perto}px`
})
const soltar = (e) => e.currentTarget.querySelectorAll('[data-icone]').forEach((el) => { el.style.width = el.style.height = '' })

// ícones próprios no estilo Liquid Glass: [cor de cima, cor de baixo, desenho(vidro, id)]
const ICONES = {
  inicio: ['#7fd0ff', '#2f63f5', (v) => <><path d="M32 12 11 30c-2 2-1 5 2 5h3v13c0 3 2 5 5 5h22c3 0 5-2 5-5V35h3c3 0 4-3 2-5Z" fill={v} /><rect x="26.5" y="38" width="11" height="15" rx="3" fill="#3f7df6" opacity=".75" /></>],
  casal: ['#ff8fa8', '#f0245c', (v) => <><path d="M25 45S9 36 9 25a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 11-16 20-16 20Z" fill={v} opacity=".75" /><path d="M39 53S23 44 23 33a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 11-16 20-16 20Z" fill={v} stroke="#fff" strokeWidth="1" /></>],
  tarefas: ['#ffffff', '#e9eaf0', () => <>{[['#0a84ff', 18], ['#ff453a', 32], ['#ff9f0a', 46]].map(([c, y]) => <g key={y}><circle cx="17" cy={y} r="5.5" fill="none" stroke={c} strokeWidth="1.6" /><circle cx="17" cy={y} r="3.4" fill={c} /><rect x="27" y={y - 1.5} width="27" height="3" rx="1.5" fill="#c3c5cd" /></g>)}</>],
  fitness: ['#9af27c', '#2fbd45', (v) => <g fill={v}><rect x="8" y="26" width="7" height="12" rx="3.5" /><rect x="14" y="18" width="10" height="28" rx="5" /><rect x="22" y="29" width="20" height="6" /><rect x="40" y="18" width="10" height="28" rx="5" /><rect x="49" y="26" width="7" height="12" rx="3.5" /></g>],
  cinema: ['#55586a', '#15161d', (v) => <><rect x="11" y="27" width="42" height="26" rx="7" fill={v} /><g transform="rotate(-10 12 24)"><rect x="11" y="14" width="42" height="11" rx="4" fill={v} /><path d="m19 14 8 11h-7l-8-11Zm17 0 8 11h-7l-8-11Z" fill="#2a2c37" /></g><path d="M27 33.5v13c0 1.5 1 2 2.300 1.200l10-6.500c1-.7 1-1.700 0-2.400l-10-6.500c-1.300-.8-2.300-.3-2.300 1.200Z" fill="#ff9f0a" /></>],
  compras: ['#ffc15e', '#ff8a00', (v) => <><path d="M23 26v-4a9 9 0 0 1 18 0v4" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" /><path d="M17 25h30l3 24c0 3-2 5-5 5H19c-3 0-5-2-5-5Z" fill={v} /></>],
  contas: ['#6ee7d0', '#0d9f8c', (v) => <><rect x="11" y="18" width="42" height="30" rx="6" fill={v} /><rect x="11" y="24" width="42" height="6" fill="#0d9f8c" opacity=".8" /><rect x="17" y="37" width="12" height="5" rx="2.5" fill="#0d9f8c" opacity=".6" /></>],
  agenda: ['#ffffff', '#e9eaf0', () => <g textAnchor="middle" fontFamily="-apple-system, system-ui, sans-serif"><text x="32" y="19" fontSize="11" fontWeight="700" fill="#ff3b30">{new Date().toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').toUpperCase()}</text><text x="32" y="50" fontSize="32" fontWeight="300" fill="#1c1c1e">{new Date().getDate()}</text></g>],
  notas: ['#ffffff', '#eceae4', (v, id) => <><clipPath id={`${id}-n`}><rect x="2" y="2" width="60" height="60" rx="14.5" /></clipPath><rect x="2" y="2" width="60" height="17" fill="#ffd01f" clipPath={`url(#${id}-n)`} /><path d="M12 30h40M12 39h40M12 48h27" stroke="#b9b7b0" strokeWidth="2.5" strokeLinecap="round" /></>],
  interesses: ['#b9a2ff', '#6a45e6', (v) => <path d="m32 12 5.9 12.6 13.6 1.9-10 9.6 2.500 13.700L32 43.200l-12 6.600 2.500-13.700-10-9.600 13.600-1.900Z" fill={v} stroke="#fff" strokeWidth="3" strokeLinejoin="round" />],
  receitas: ['#ff8a75', '#e8392f', (v) => <g fill={v}><path d="M18 12v13c0 4 2 6 5 7v18a3 3 0 0 0 6 0V32c3-1 5-3 5-7V12h-3v12h-3.500V12h-3v12H21V12Z" /><path d="M47 12c-6 2-9 9-9 17v7h5v14a3 3 0 0 0 6 0V13c0-1-1-1.500-2-1Z" /></g>],
  ingredientes: ['#a8e86b', '#3f9f2f', (v) => <><path d="M14 46c-3-18 11-32 37-33 1 25-13 40-31 37Z" fill={v} /><path d="M15 51C22 39 30 31 40 24" fill="none" stroke="#3f9f2f" strokeWidth="3" strokeLinecap="round" /></>],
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
  height: 68, borderRadius: 28, gap: 10, padding: '0 12px 3px',
  background: 'linear-gradient(rgb(255 255 255 / .2), rgb(255 255 255 / .1))',
  backdropFilter: 'blur(18px) saturate(180%)', WebkitBackdropFilter: 'blur(18px) saturate(180%)',
  boxShadow: 'inset 0 1px .5px rgb(255 255 255 / .55), inset 0 -1px .5px rgb(255 255 255 / .25), inset 0 0 0 .5px rgb(255 255 255 / .35), 0 10px 30px rgb(0 0 0 / .25)',
}

// com tela larga cada submenu ganha o próprio ícone; em telas menores fica um por área
const LARGA = '(min-width: 940px)'
const ouvirTela = (avisar) => {
  const m = window.matchMedia(LARGA)
  m.addEventListener('change', avisar)
  return () => m.removeEventListener('change', avisar)
}

export default function Dock({ areas, area, aba, ir }) {
  const larga = useSyncExternalStore(ouvirTela, () => window.matchMedia(LARGA).matches)
  const itens = Object.entries(areas).flatMap(([id, a], n) => {
    const separa = n > 0
    if (!larga || a.abas.length < 2) return [{ chave: id, icone: id, nome: a.nome, abas: a.abas, selo: a.selo, ativo: area === id, abrir: () => ir(id), separa: larga && separa && (a.abas.length > 1 || id === 'cinema') }]
    return a.abas.map((b, i) => ({ chave: b, icone: b.toLowerCase(), nome: b, abas: [], ativo: area === id && aba === b, abrir: () => ir(id, b), separa: separa && i === 0 }))
  })
  return (
    <nav style={{ ...VIDRO, gap: larga ? 8 : VIDRO.gap }} onMouseMove={ampliar} onMouseLeave={soltar} className="dock fixed bottom-2 left-1/2 z-30 hidden -translate-x-1/2 items-end md:flex">
      {itens.map((d) => (
        <Fragment key={d.chave}>
          {d.separa && <span aria-hidden="true" className="mb-4 h-10 w-px shrink-0 bg-white/40" />}
          <div className="group relative flex flex-col items-center">
            <div className="invisible absolute bottom-full pb-3 opacity-0 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="menu w-max p-1 text-sm">
                <b className="block px-3 py-1 text-center font-medium">{d.nome}</b>
                {d.abas.length > 1 && d.abas.map((b) => <button key={b} onClick={() => ir(d.chave, b)} className="block w-full min-w-28 rounded-md px-3 py-1 text-left hover:bg-blue-500 hover:text-white">{b}</button>)}
              </div>
            </div>
            <button data-icone style={{ borderRadius: '24%', boxShadow: 'none' }} aria-label={d.nome} aria-current={d.ativo ? 'page' : undefined} onClick={d.abrir} className="size-13 shrink-0 drop-shadow-md active:brightness-75">
              <Icone id={d.icone} />
            </button>
            {!!d.selo && <span className="pointer-events-none absolute -top-1 -right-1 rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">{d.selo}</span>}
            <span className={`mt-0.5 size-1 rounded-full bg-current ${d.ativo ? '' : 'opacity-0'}`} />
          </div>
        </Fragment>
      ))}
    </nav>
  )
}