import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth'
import { auth, google, EMAILS } from './firebase'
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
import { TelaAjustes } from './Ajustes'
import { FUNDOS } from './wallpapers'
import { Ingredientes, Receitas } from './Fitness'
import { useAjustes } from './hooks/useAjustes'

const AREAS = {
  inicio: { nome: 'Início', icone: 'M3 11l9-8 9 8M5 10v10h14V10', abas: [] },
  casal: { nome: 'Casal', cor: 'from-pink-400 to-rose-600', icone: 'M12 21S3 15 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.500C21 15 12 21 12 21Z', abas: ['Compras', 'Tarefas', 'Agenda', 'Notas'] },
  pessoal: { nome: 'Pessoal', cor: 'from-sky-400 to-blue-600', icone: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9c0-4 4-6 8-6s8 2 8 6', abas: ['Tarefas', 'Notas', 'Interesses'] },
  fitness: { nome: 'Fitness', cor: 'from-lime-400 to-green-600', icone: 'M3 12h4l3-8 4 16 3-8h4', abas: ['Receitas', 'Ingredientes'] },
  cinema: { nome: 'Cinema', cor: 'from-amber-400 to-orange-600', icone: 'M4 5h16v14H4V5Zm4 0v14m8-14v14M4 9.5h4m8 0h4M4 14.5h4m8 0h4', abas: [] },
  ajustes: { nome: 'Ajustes', cor: 'from-gray-400 to-gray-600', icone: 'M4 7h10m4 0h2M4 17h2m4 0h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', abas: [] },
}

export default function App() {
  const [user, setUser] = useState(undefined)
  const [area, setArea] = useState('inicio')
  const [aba, setAba] = useState('Compras')
  const [erro, setErro] = useState('')
  const [aj, salvarAj, pronto] = useAjustes(user?.uid)
  const [intro, setIntro] = useState(true)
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
  const caminho = (nome) => area === 'casal' ? `casal/dados/${nome}` : `usuarios/${user?.uid}/${nome}`
  const telas = {
    Compras: <Compras />,
    Tarefas: <Quadro key={caminho('tarefas')} caminho={caminho('tarefas')} />,
    Notas: <Notas key={caminho('notas')} caminho={caminho('notas')} autor={nome} />,
    Agenda: <Agenda caminho={caminho('agenda')} />,
    Interesses: <Interesses caminho={caminho('interesses')} />,
    Receitas: <Receitas />,
    Ingredientes: <Ingredientes />,
  }

  return (
    <>
      {user && <Fundo valor={estilo.background} />}
      <div className={`aurora fixed inset-0 z-50 flex flex-col items-center justify-center gap-12 transition-all duration-1000 ${!user || intro || !pronto ? '' : 'pointer-events-none invisible opacity-0'}`}>
        <Ola />
        {user === null && (
          <div className="surgir px-6 text-center text-white">
            <button className="rounded-full bg-white px-8 py-3 font-semibold text-neutral-900 shadow-xl hover:scale-105" onClick={() => signInWithPopup(auth, google).catch((e) => e.code === 'auth/popup-blocked' ? signInWithRedirect(auth, google) : setErro(`Não foi possível entrar: ${e.code}`))}>Entrar com Google</button>
            {erro && <p role="alert" className="mt-4 text-sm">{erro}</p>}
          </div>
        )}
      </div>
      {user && (
        <div className="flex h-dvh items-center justify-center">
          <div className="glass  flex h-full w-full flex-col overflow-hidden md:h-[min(720px,86dvh)] md:w-[min(1040px,92vw)] md:flex-row janela">
            <nav className="order-last flex shrink-0 justify-around border-t border-current/10 px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:order-first md:w-52 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:border-r md:p-3">
              <div aria-hidden="true" className="mb-4 hidden gap-2 md:flex">
                <span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
              </div>
              {Object.entries(AREAS).map(([id, a]) => (
                <button key={id} onClick={() => { setArea(id); setAba(a.abas[0]) }} className={`flex flex-col items-center gap-1 rounded-lg px-2 py-1 text-[11px] md:flex-row md:gap-3 md:text-sm ${area === id ? 'font-semibold text-blue-500 md:bg-blue-500 md:text-white' : 'opacity-70'}`}>
                  <svg viewBox="0 0 24 24" className="size-6 md:size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={a.icone} /></svg>
                  {a.nome}
                </button>
              ))}
            </nav>
            <main key={area} className="flex flex-col min-h-0 min-w-0 flex-1 overflow-y-auto px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6 md:p-7">
              <header className="mb-5 flex items-center justify-between">
                <h1 className="text-4xl font-bold md:text-2xl">{atual.nome}</h1>
                <Instalar compacto />
                <Perfil foto={aj.foto || user.photoURL} nome={nome} email={user.email} ajustes={() => setArea('ajustes')} sair={() => signOut(auth)} />
              </header>
            {atual.abas.length > 1 && (
              <div className="mb-5 flex rounded-xl bg-black/10 p-1 dark:bg-white/10">
                {atual.abas.map((a) => (
                  <button key={a} onClick={() => setAba(a)} className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition ${aba === a ? 'bg-white shadow dark:bg-white/20' : 'opacity-70'}`}>{a}</button>
                ))}
              </div>
            )}

            {area === 'cinema' ? <Cinema /> : area === 'inicio' ? <Inicio uid={user.uid} nome={nome} ir={(a, b) => { setArea(a); setAba(b) }} /> : area === 'ajustes' ? (
              <div className="space-y-4"><TelaAjustes aj={aj} salvar={salvarAj} nome={nome} sair={() => signOut(auth)} /><Instalar /></div>
            ) : telas[aba]}
            </main>
          </div>
        </div>
      )}
    </>
  )
}
