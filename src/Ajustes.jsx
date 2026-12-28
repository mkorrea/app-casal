import Aparencia from './Aparencia'

import { useState } from 'react'
import { reduzir } from './utils/reduzir'
import { ativarPush } from './push'
// import { auth } from './firebase'
import { FUNDOS } from './wallpapers'


function Previa({ id, fundo, ativo, escolher }) {
  const [pronta, setPronta] = useState(false)
  const foto = fundo.startsWith('url')
  return (
    <button aria-label={`Fundo ${id}`} aria-pressed={ativo} onClick={escolher} style={foto ? undefined : { background: fundo }} className={`relative h-24 w-16 overflow-hidden rounded-xl hover:scale-105 ${foto && !pronta ? 'animate-pulse bg-black/15 dark:bg-white/15' : ''} ${ativo ? 'ring-3 ring-blue-500 ring-offset-2' : ''}`}>
      {foto && <img src={fundo.match(/url\("([^"]+)"\)/)?.[1]} alt="" loading="lazy" decoding="async" onLoad={() => setPronta(true)} className={`size-full object-cover transition-opacity duration-500 ${pronta ? 'opacity-100' : 'opacity-0'}`} />}
    </button>
  )
}

const Switch = ({ ligado, mudar, rotulo }) => (
  <label className="flex items-center justify-between gap-3">{rotulo}
    <button role="switch" aria-checked={ligado} aria-label={rotulo} onClick={() => mudar(!ligado)} className={`h-8 w-14 shrink-0 rounded-full p-1 duration-300 ${ligado ? 'bg-green-500' : 'bg-black/15 dark:bg-white/20'}`}>
      <span className={`block size-6 rounded-full bg-white shadow transition-transform duration-300 ${ligado ? 'translate-x-6' : ''}`} />
    </button>
  </label>
)

// miniaturas no estilo "Aparência" dos Ajustes do macOS
const Pontos = ({ x }) => ['#ff5f57', '#febc2e', '#28c840'].map((c, i) => <circle key={c} cx={x + i * 6} cy="34" r="2.2" fill={c} />)

const Mesa = ({ escuro }) => (
  <>
    <rect width="68" height="46" fill={escuro ? '#14146b' : '#2f6fd6'} />
    <path d="M0 34C20 30 42 18 54 0h14v46H0Z" fill={escuro ? '#2a23a8' : '#8fb8e8'} />
  </>
)

const Tema = ({ escuro }) => (
  <>
    <Mesa escuro={escuro} />
    <rect x="8" y="7" width="42" height="10" rx="3" fill={escuro ? '#23233a' : '#eef2f8'} />
    <rect x="11" y="9.5" width="28" height="5" rx="2.5" fill="#2f7cf6" />
    <rect x="13" y="22" width="60" height="30" rx="5" fill={escuro ? '#1d1d24' : '#f6f6f8'} />
    <Pontos x={20} />
  </>
)

const Lateral = ({ aberto }) => (
  <>
    <Mesa />
    <rect x="7" y="7" width="54" height="32" rx="5" fill="#fff" />
    {aberto && (
      <>
        <path d="M12 7h12v32H12a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5Z" fill="#d5d9e0" />
        {[19, 24, 29].map((y) => <rect key={y} x="10" y={y} width="11" height="2.5" rx="1.2" fill={y === 19 ? '#2f7cf6' : '#9aa0ab'} />)}
      </>
    )}
    {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => <circle key={c} cx={12 + i * 4.5} cy="12" r="1.6" fill={c} />)}
  </>
)

const Miniaturas = ({ valor, mudar, opcoes, rotulo }) => (
  <div role="radiogroup" aria-label={rotulo} className="ml-auto flex gap-3">
    {opcoes.map(([v, t, desenho]) => (
      <button key={v} role="radio" aria-checked={valor === v} onClick={() => mudar(v)} className="flex flex-col items-center gap-1.5">
        <span className={`block overflow-hidden rounded-lg border border-black/10 dark:border-white/15 ${valor === v ? 'ring-3 ring-blue-500' : ''}`}>
          <svg viewBox="0 0 68 46" width="68" height="46" aria-hidden="true" className="block">{desenho}</svg>
        </span>
        <span className={`text-xs ${valor === v ? 'font-semibold' : 'opacity-50'}`}>{t}</span>
      </button>
    ))}
  </div>
)

const AUTO = (
  <>
    <Tema />
    <svg x="34" width="34" height="46" viewBox="34 0 34 46"><Tema escuro /></svg>
  </>
)

export function TelaAjustes({ aj, salvar, sair }) {
  const [permissao, setPermissao] = useState(() => window.Notification?.permission)
  const foto = (campo, max) => async (e) => e.target.files[0] && salvar({ [campo]: await reduzir(e.target.files[0], max) })
  const escala = aj.escala || 100
  const tema = aj.dinamico ? 'auto' : aj.tema === 'dark' ? 'dark' : 'light'
  const lateral = (aj.lateral || aj.menu) === 'colapsado' ? 'colapsado' : 'expandido'
  return (
    <div className="space-y-3">
      <section className="cartao space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>Aparência<small className="block opacity-50">Auto: claro das 6h às 18h</small></div>
          <Miniaturas rotulo="Aparência" valor={tema} mudar={(v) => salvar(v === 'auto' ? { dinamico: true } : { tema: v, dinamico: false })} opcoes={[['auto', 'Auto', AUTO], ['light', 'Claro', <Tema />], ['dark', 'Escuro', <Tema escuro />]]} />
        </div>
        <div className="hidden items-start justify-between gap-3 border-t border-current/10 pt-3 md:flex">Menu lateral
          <Miniaturas rotulo="Menu lateral" valor={lateral} mudar={(v) => salvar({ lateral: v })} opcoes={[['expandido', 'Expandido', <Lateral aberto />], ['colapsado', 'Recolhido', <Lateral />]]} />
        </div>
        <div className="hidden border-t border-current/10 pt-3 md:block">
          <Switch rotulo="Dock" ligado={aj.dockLigado ?? (aj.menu ? aj.menu === 'dock' || aj.menu === 'ambos' : !!aj.dock)} mudar={(v) => salvar({ dockLigado: v })} />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-current/10 pt-3">Tamanho da interface
          <span className="flex items-center gap-2">
            <button aria-label="Diminuir" onClick={() => salvar({ escala: Math.max(80, escala - 10) })} className="size-9 rounded-full bg-black/5 text-sm dark:bg-white/10">A−</button>
            <b className="w-12 text-center">{escala}%</b>
            <button aria-label="Aumentar" onClick={() => salvar({ escala: Math.min(130, escala + 10) })} className="size-9 rounded-full bg-black/5 text-lg dark:bg-white/10">A+</button>
          </span>
        </div>
        <button onClick={() => ativarPush().then(setPermissao).catch((e) => alert(e.message))} className="text-blue-500">{permissao === 'granted' ? 'Notificações ativas · registrar de novo' : 'Ativar notificações neste aparelho'}</button>
        {permissao === 'denied' && <p className="text-sm opacity-60">As notificações estão bloqueadas nas configurações do navegador.</p>}
      </section>
      <Aparencia aj={aj} salvar={salvar} />
      <section className="cartao">
        <h2 className="mb-2 font-semibold">Fundo</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(FUNDOS).map(([id, f]) => <Previa key={id} id={id} fundo={f} ativo={aj.fundo === id} escolher={() => salvar({ fundo: id })} />)}
        </div>
        <label className="mt-3 block text-blue-500">Enviar uma foto<input type="file" accept="image/*" className="hidden" onChange={foto('fundo', 1400)} /></label>
      </section>
      <button onClick={sair} className="cartao w-full text-red-500">Sair da conta</button>
    </div>
  )
}
