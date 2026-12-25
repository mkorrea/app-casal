import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db, google, EMAILS } from './firebase'
import BarraTopo from './BarraTopo'
import Dock from './Dock'
import Contas from './Contas'
import Avisos from './Avisos'
import Quadro from './Quadro'
import Fundo from './Fundo'
import Ola from './Ola'
import Cinema from './Cinema'
import Instalar from './Instalar'
import { Agenda } from './Agenda'
import Compras from './Compras'
import Interesses from './Interesses'
import Notas from './Notas'
import Inicio from './Inicio'
import Perfil from './Perfil'
import MeuPerfil from './MeuPerfil'
import { useLista } from './data'
import { TelaAjustes } from './Ajustes'
import { FUNDOS } from './wallpapers'
import { Ingredientes, Receitas } from './Fitness'
import { useAjustes } from './hooks/useAjustes'

const AREAS = {
  inicio: { nome: 'Início', icone: 'M3 11l9-8 9 8M5 10v10h14V10', abas: [] },
  casal: { nome: 'Casal', cor: 'from-pink-400 to-rose-600', icone: 'M12 21S3 15 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.500C21 15 12 21 12 21Z', abas: ['Compras', 'Contas', 'Tarefas', 'Agenda', 'Notas'] },
  pessoal: { nome: 'Pessoal', cor: 'from-sky-400 to-blue-600', icone: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9c0-4 4-6 8-6s8 2 8 6', abas: ['Tarefas', 'Notas', 'Interesses'] },
  fitness: { nome: 'Fitness', cor: 'from-lime-400 to-green-600', icone: 'M3 12h4l3-8 4 16 3-8h4', abas: ['Receitas', 'Ingredientes'] },
  cinema: { nome: 'Cinema', cor: 'from-amber-400 to-orange-600', icone: 'M4 5h16v14H4V5Zm4 0v14m8-14v14M4 9.5h4m8 0h4M4 14.5h4m8 0h4', abas: [] },
  perfil: { nome: 'Perfil', cor: 'from-fuchsia-400 to-purple-600', icone: 'M4 5h16v14H4zM9 11a2 2 0 1 0 0-.1M6 16c1-3 5-3 6 0m2-6h4m-4 4h4', abas: [] },
  ajustes: { nome: 'Ajustes', cor: 'from-gray-400 to-gray-600', icone: 'M4 7h10m4 0h2M4 17h2m4 0h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', abas: [] },
}

export default function App() {
  const [user, setUser] = useState(undefined)
  const [area, setArea] = useState('inicio')
  const [aba, setAba] = useState('Compras')
  const [erro, setErro] = useState('')
  const [aj, salvarAj, pronto] = useAjustes(user?.uid)
  const [max, setMax] = useState(false)
  const [min, setMin] = useState(false)
  const mural = useLista(user ? 'casal/dados/mural' : '')
  const novos = mural.itens.filter((m) => m.de !== user?.uid && (!m.para || m.para === user?.uid) && m.criado?.toMillis() > Math.max(aj.lidoMural || 0, new Date().getTime() - 864e5)).length
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const arrastar = (e) => {
    if (max || window.innerWidth < 768 || e.button || e.target.closest('button,input,a,[tabindex]') || !e.target.closest('[data-arrastar]')) return
    const janela = e.currentTarget, x = e.clientX - pos.x, y = e.clientY - pos.y
    const mover = (m) => setPos({ x: m.clientX - x, y: Math.max(-20, m.clientY - y) })
    janela.style.transition = 'none'
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', () => { janela.style.transition = ''; window.removeEventListener('pointermove', mover) }, { once: true })
  }
  const ir = (a, b) => { setMin(false); setArea(a); setAba(b ?? AREAS[a].abas[0]) }
  // não repete o "olá" se foi visto nos últimos 10 minutos
  const [intro, setIntro] = useState(() => new Date().getTime() - Number(localStorage.getItem('ola')) > 10 * 60 * 1000)
  useEffect(() => {
    const marcar = () => localStorage.setItem('ola', new Date().getTime())
    marcar()
    document.addEventListener('visibilitychange', marcar)
    return () => document.removeEventListener('visibilitychange', marcar)
  }, [])
  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 3200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    if (u && !EMAILS.includes(u.email.toLowerCase())) {
      setErro('Essa conta não tem acesso.')
      return signOut(auth)
    }
    setUser(u)
  }), [])

  const estilo = { background: aj.fundo.startsWith('data:') ? `url(${aj.fundo}) center/cover` : FUNDOS[aj.fundo] || FUNDOS[0] }
  const nome = aj.nome || user?.displayName?.split(' ')[0]
  const atual = AREAS[area]
  // perfil e ajustes ficam no menu da foto
  const menu = Object.fromEntries(Object.entries(AREAS).filter(([id]) => id !== 'perfil' && id !== 'ajustes'))
  // publica nome e foto para a outra pessoa ver
  useEffect(() => {
    if (user && pronto) setDoc(doc(db, 'casal', 'dados', 'perfis', user.uid), { nome: nome || '', foto: aj.foto || user.photoURL || '' }).catch(() => {})
  }, [user, pronto, nome, aj.foto])
  // como no macOS, a janela sem foco perde destaque
  const [inativa, setInativa] = useState(false)
  useEffect(() => {
    const fora = () => setInativa(true), dentro = () => setInativa(false)
    window.addEventListener('blur', fora)
    window.addEventListener('focus', dentro)
    return () => { window.removeEventListener('blur', fora); window.removeEventListener('focus', dentro) }
  }, [])
  const caminho = (nome) => area === 'casal' ? `casal/dados/${nome}` : `usuarios/${user?.uid}/${nome}`
  const telas = {
    Compras: <Compras />,
    Contas: <Contas quem={nome} />,
    Tarefas: <Quadro key={caminho('tarefas')} caminho={caminho('tarefas')} />,
    Notas: <Notas key={caminho('notas')} caminho={caminho('notas')} autor={nome} />,
    Agenda: <Agenda caminho={caminho('agenda')} />,
    Interesses: <Interesses caminho={caminho('interesses')} />,
    Receitas: <Receitas />,
    Ingredientes: <Ingredientes />,
  }

  const ponto = 'size-3 rounded-full hover:brightness-90'
  const sinais = (
    <div className="semaforo flex gap-2">
      <button aria-label="Fechar janela" title="Fechar" onClick={() => setMin(true)} className={`${ponto} bg-[#ff5f57]`}>×</button>
      <button aria-label="Minimizar janela" title="Minimizar" onClick={() => setMin(true)} className={`${ponto} bg-[#febc2e]`}>−</button>
      <button aria-label="Maximizar ou restaurar janela" title="Maximizar" onClick={() => setMax(!max)} className={`${ponto} bg-[#28c840]`}>+</button>
    </div>
  )

  return (
    <>
      {user && <Fundo valor={estilo.background} />}
      <div className={`aurora fixed inset-0 z-50 flex flex-col items-center justify-center gap-12 transition-all duration-1000 ${!user || intro || !pronto ? '' : 'pointer-events-none invisible opacity-0'}`}>
        {(intro || user === null) && <Ola />}
        {user === null && (
          <div className="surgir px-6 text-center text-white">
            <button className="rounded-full bg-white px-8 py-3 font-semibold text-neutral-900 shadow-xl hover:scale-105" onClick={() => signInWithPopup(auth, google).catch((e) => e.code === 'auth/popup-blocked' ? signInWithRedirect(auth, google) : setErro(`Não foi possível entrar: ${e.code}`))}>Entrar com Google</button>
            {erro && <p role="alert" className="mt-4 text-sm">{erro}</p>}
          </div>
        )}
      </div>
      {user && (
        <div className={`flex h-dvh items-center justify-center md:pt-8 ${aj.dock ? 'md:pb-22' : ''}`}>
          <BarraTopo ir={ir} />
          <Avisos />
          {aj.dock && <Dock areas={menu} area={area} ir={ir} />}
          <div onPointerDown={arrastar} style={max || min ? undefined : { translate: `${pos.x}px ${pos.y}px` }} className={`glass mac relative ${aj.opaco ? 'opaco' : ''} ${inativa ? 'inativa' : ''} flex h-full w-full flex-col overflow-hidden md:flex-row transition-[width,height,translate,scale,opacity,visibility] duration-500 ${min ? 'md:pointer-events-none md:invisible md:translate-y-1/2 md:scale-50 md:opacity-0' : ''} ${max ? 'md:h-full md:w-full' : 'janela md:h-[min(800px,96%)] md:w-[min(1180px,94vw)]'}`}>
            <nav className={`lateral ${aj.dock ? 'md:hidden!' : ''} order-last flex shrink-0 justify-around border-t border-current/10 px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:order-first md:w-52 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:border-r md:p-3 md:overflow-y-auto`}>
              <div data-arrastar className="hidden h-13 shrink-0 items-center px-2 md:flex">{sinais}</div>
              {Object.entries(menu).map(([id, a]) => (
                <div key={id} className="md:shrink-0">
                <button onClick={() => { setArea(id); setAba(a.abas[0]) }} aria-current={area === id ? 'page' : undefined} className={`item relative flex w-full flex-col items-center gap-1 rounded-lg px-2 py-1 text-[11px] md:flex-row md:gap-3 md:text-sm ${area === id ? 'font-semibold text-blue-500 md:bg-blue-500 md:text-white' : 'opacity-70'}`}>
                  <svg viewBox="0 0 24 24" className="size-6 md:size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={a.icone} /></svg>
                  {a.nome}
                </button>
                </div>
              ))}
            </nav>
            <main key={area} className="conteudo flex flex-col min-h-0 min-w-0 flex-1 overflow-y-auto px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6 md:p-7">
              <header data-arrastar onDoubleClick={(e) => !e.target.closest('button,[tabindex]') && setMax(!max)} className="barra-titulo mb-5 flex items-center justify-between">
                {aj.dock && <div className="mr-4 hidden md:block">{sinais}</div>}
                <h1 className="mr-auto text-4xl font-bold md:text-2xl">{atual.nome}</h1>
                <Instalar compacto />
                <Perfil foto={aj.foto || user.photoURL} nome={nome} email={user.email} aviso={novos} meu={() => ir('perfil')} ajustes={() => setArea('ajustes')} sair={() => signOut(auth)} />
              </header>
            {atual.abas.length > 1 && (
              <div className={`mb-5 flex rounded-xl bg-black/10 p-1 dark:bg-white/10`}>
                {atual.abas.map((a) => (
                  <button key={a} onClick={() => setAba(a)} className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition ${aba === a ? 'bg-white shadow dark:bg-white/20' : 'opacity-70'}`}>{a}</button>
                ))}
              </div>
            )}

            {area === 'perfil' ? <MeuPerfil aj={aj} salvar={salvarAj} nome={nome} user={user} /> : area === 'cinema' ? <Cinema /> : area === 'inicio' ? <Inicio uid={user.uid} nome={nome} ir={(a, b) => { setArea(a); setAba(b) }} /> : area === 'ajustes' ? (
              <div className="space-y-4"><TelaAjustes aj={aj} salvar={salvarAj} sair={() => signOut(auth)} /><Instalar /></div>
            ) : telas[aba]}
            </main>
          </div>
        </div>
      )}
    </>
  )
}
