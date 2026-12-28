import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth'
import { auth, google, EMAILS } from './firebase'
import BarraTopo from './BarraTopo'
import Dock from './Dock'
import Contas from './Contas'
import MeuPerfil from './MeuPerfil'
import { useLista } from './data'
import { doc, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import MenuArea from './MenuArea'
import Avisos from './Avisos'
import Quadro from './Quadro'
import Escopo from './Escopo'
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
import MenuContexto from './MenuContexto'

const AREAS = {
  inicio: { nome: 'Início', icone: 'M3 11.5 12 4l9 7.5M5.5 10v10H10v-5.500h4V20h4.500V10', abas: [] },
  casal: { nome: 'Organizar', cor: 'from-pink-400 to-rose-600', icone: 'M12 20s-8-4.800-8-10.600a4.200 4.200 0 0 1 8-1.800 4.200 4.200 0 0 1 8 1.800C20 15.200 12 20 12 20Z', abas: ['Compras', 'Contas', 'Tarefas', 'Agenda', 'Notas', 'Interesses'] },
  fitness: { nome: 'Fitness', cor: 'from-lime-400 to-green-600', icone: 'M3 10v4M6.500 7v10M6.500 12h11M17.500 7v10M21 10v4', abas: ['Receitas', 'Ingredientes'] },
  cinema: { nome: 'Cinema', cor: 'from-amber-400 to-orange-600', icone: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm5 4v6l5-3Z', abas: [] },
  perfil: { nome: 'Perfil', cor: 'from-rose-400 to-pink-600', icone: 'M12 21.500a9.500 9.500 0 1 0 0-19 9.500 9.500 0 0 0 0 19Zm0-8.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5.500 5.500c1.200-2.300 3.200-3.500 5.500-3.500s4.3 1.2 5.500 3.500', abas: [] },
  ajustes: { nome: 'Ajustes', cor: 'from-gray-400 to-gray-600', icone: 'M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.1 2.1M16.600 16.600l2.1 2.1M5.300 18.700l2.1-2.1M16.600 7.400l2.1-2.1', abas: [] },
}

export default function App() {
  const [user, setUser] = useState(undefined)
  const [area, setArea] = useState('inicio')
  const [aba, setAba] = useState('Compras')
  const [erro, setErro] = useState('')
  const [aj, salvarAj, pronto] = useAjustes(user?.uid)
  const mural = useLista(user ? 'casal/dados/mural' : null)
  useEffect(() => {
    if (user && pronto) setDoc(doc(db, 'casal', 'dados', 'perfis', user.uid), { nome: aj.nome || user.displayName?.split(' ')[0] || '', foto: aj.foto || user.photoURL || '' }, { merge: true }).catch(console.error)
  }, [user, pronto, aj.nome, aj.foto])
  const menu = (aj.lateral || aj.menu) === 'colapsado' ? 'colapsado' : 'lateral'
  const temDock = aj.dockLigado ?? (aj.menu ? aj.menu === 'dock' || aj.menu === 'ambos' : !!aj.dock)
  const [aberta, setAberta] = useState(false)
  const [max, setMax] = useState(false)
  const [min, setMin] = useState(false)
  const [pedirEdicao, setPedirEdicao] = useState(false)
  const ir = (a, b) => { setMin(false); setArea(a); setAba(b ?? (AREAS[a].abas.length > 1 ? null : AREAS[a].abas[0])) }
  const meuPerfil = () => { document.activeElement?.blur(); ir('perfil'); setPedirEdicao(true) }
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
  // página com seletor Nós/Eu; a key separa o estado de cada página
  const comEscopo = (pagina, tela, inicial) => <Escopo key={pagina} pagina={pagina} inicial={inicial}>{tela}</Escopo>
  const telas = {
    Compras: <Compras />,
    Contas: <Contas quem={nome} />,
    Tarefas: comEscopo('Tarefas', (raiz) => <Quadro caminho={`${raiz}/tarefas`} />),
    Notas: comEscopo('Notas', (raiz) => <Notas caminho={`${raiz}/notas`} autor={nome} />),
    Agenda: <Agenda caminho="casal/dados/agenda" />,
    Interesses: comEscopo('Interesses', (raiz) => <Interesses caminho={`${raiz}/interesses`} />, 'eu'),
    Receitas: <Receitas />,
    Ingredientes: <Ingredientes />,
  }

  const areas = { ...AREAS, perfil: { ...AREAS.perfil, selo: user ? mural.itens.filter((m) => m.de !== user.uid && !m.lido).length : 0 } }
  const ponto = 'size-3 rounded-full hover:brightness-90'
  const sinais = (
    <div className="flex gap-2">
      <button aria-label="Fechar janela" title="Fechar" onClick={() => setMin(true)} className={`${ponto} bg-[#ff5f57]`} />
      <button aria-label="Minimizar janela" title="Minimizar" onClick={() => setMin(true)} className={`${ponto} bg-[#febc2e]`} />
      <button aria-label="Maximizar ou restaurar janela" title="Maximizar" onClick={() => setMax(!max)} className={`${ponto} bg-[#28c840]`} />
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
        <div className={`flex h-dvh items-center justify-center md:pt-8 ${temDock ? 'md:pb-23' : ''}`}>
          <BarraTopo areas={AREAS} ir={ir} />
          <Avisos />
          <MenuContexto ir={ir} max={max} maximizar={() => setMax(!max)} minimizar={() => setMin(true)} />
          {temDock && <Dock areas={areas} area={area} aba={aba} ir={ir} />}
          <div
            onMouseMove={menu === 'colapsado' ? (e) => {
              const x = e.clientX - e.currentTarget.getBoundingClientRect().left
              if (x < 24) setAberta(true)
              else if (x > 244) setAberta(false)
            } : undefined}
            onMouseLeave={() => setAberta(false)}
            className={`glass flex h-full w-full flex-col overflow-hidden md:flex-row transition-all duration-500 ${min ? 'md:pointer-events-none md:invisible md:translate-y-1/2 md:scale-50 md:opacity-0' : ''} ${max ? 'md:h-full md:w-full' : 'janela md:h-[min(800px,96%)] md:w-[min(1180px,94vw)]'}`}>
            <nav className={`${menu === 'colapsado' ? `menu-colapsado ${aberta ? 'aberto' : ''}` : ''} order-last flex shrink-0 justify-around border-t border-current/10 px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:order-first md:w-52 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:border-r md:p-3 md:overflow-y-auto`}>
              <div className="mb-4 hidden md:block">{sinais}</div>
              {Object.entries(areas).map(([id, a]) => (
                <div key={id} className="md:shrink-0">
                <button onClick={() => ir(id)} className={`flex w-full flex-col items-center gap-1 rounded-lg px-2 py-1 text-[11px] md:flex-row md:gap-3 md:text-sm ${area === id ? 'font-semibold text-blue-500 md:bg-blue-500 md:text-white' : 'opacity-70'}`}>
                  <svg viewBox="0 0 24 24" className="size-6 md:size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={a.icone} /></svg>
                  {a.nome}{!!a.selo && <b className="rounded-full bg-red-500 px-1.5 text-[10px] text-white md:ml-auto">{a.selo}</b>}
                </button>
                {a.abas.length > 1 && (
                  <div className="hidden md:block">
                    {a.abas.map((b) => <button key={b} onClick={() => ir(id, b)} className={`block w-full rounded-md py-1 pr-2 pl-10 text-left text-[13px] hover:bg-black/5 dark:hover:bg-white/10 ${area === id && aba === b ? 'bg-black/10 font-semibold dark:bg-white/15' : 'opacity-60'}`}>{b}</button>)}
                  </div>
                )}
                </div>
              ))}
            </nav>
            <main key={area} className="flex flex-col min-h-0 min-w-0 flex-1 overflow-y-auto px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6 md:p-7">
              <header className="mb-5 flex items-center justify-between">
                {menu === 'colapsado' && !aberta && <div className="mr-4 hidden md:block">{sinais}</div>}
                <h1 className="mr-auto text-4xl font-bold md:text-2xl">
                  {aba && atual.abas.length > 1 ? (
                    <>
                      <button onClick={() => setAba(null)} title={`Voltar para ${atual.nome}`} className="hover:text-blue-500">
                        <span className="md:hidden">‹ </span>{atual.nome}
                      </button>
                      <span className="hidden opacity-40 md:inline"> › {aba}</span>
                    </>
                  ) : atual.nome}
                </h1>
                <Instalar compacto />
                <Perfil foto={aj.foto || user.photoURL} nome={nome} email={user.email} abrir={meuPerfil} ajustes={() => setArea('ajustes')} sair={() => signOut(auth)} />
              </header>

            {area === 'perfil' ? <MeuPerfil salvar={salvarAj} abrirEdicao={pedirEdicao} fechouEdicao={() => setPedirEdicao(false)} /> : area === 'cinema' ? comEscopo('Cinema', (raiz, eu) => <Cinema caminho={`${raiz}/filmes`} pessoal={eu} />) : area === 'inicio' ? <Inicio uid={user.uid} nome={nome} ir={(a, b) => { localStorage.setItem(`escopo-${b}`, a === 'pessoal' ? 'eu' : 'casal'); setArea(a === 'pessoal' ? 'casal' : a); setAba(b) }} /> : area === 'ajustes' ? (
              <div className="space-y-4"><TelaAjustes aj={aj} salvar={salvarAj} nome={nome} sair={() => signOut(auth)} /><Instalar /></div>
            ) : atual.abas.length > 1 && !aba ? <MenuArea abas={atual.abas} abrir={setAba} /> : telas[aba]}
            </main>
          </div>
        </div>
      )}
    </>
  )
}
