
import { useState } from 'react'
import { reduzir } from './utils/reduzir'
import { ativarPush } from './push'
import { auth } from './firebase'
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

export function TelaAjustes({ aj, salvar, nome, sair }) {
  const [editando, setEditando] = useState(false)
  const [permissao, setPermissao] = useState(() => window.Notification?.permission)
  const foto = (campo, max) => async (e) => e.target.files[0] && salvar({ [campo]: await reduzir(e.target.files[0], max) })
  const escala = aj.escala || 100
  return (
    <div className="space-y-3">
      <section className="cartao space-y-2">
        <div className="flex items-center gap-3">
          <img src={aj.foto || auth.currentUser.photoURL} alt="" referrerPolicy="no-referrer" className="size-12 rounded-full object-cover" />
          <b className="min-w-0 flex-1 truncate">{nome}</b>
          <button aria-label="Editar perfil" aria-expanded={editando} onClick={() => setEditando(!editando)} className="size-9 rounded-full bg-black/5 dark:bg-white/10">✎</button>
        </div>
        {editando && (
          <>
            <input key={nome} defaultValue={nome} aria-label="Nome" className="campo" onBlur={(e) => salvar({ nome: e.target.value.trim() })} />
            <label className="block text-blue-500">Trocar foto<input type="file" accept="image/*" className="hidden" onChange={foto('foto', 200)} /></label>
          </>
        )}
      </section>
      <section className="cartao space-y-3">
        <Switch rotulo="Menu lateral como Dock (computador)" ligado={!!aj.dock} mudar={(v) => salvar({ dock: v })} />
        <Switch rotulo="Modo escuro" ligado={aj.tema === 'dark'} mudar={(v) => salvar({ tema: v ? 'dark' : 'light', dinamico: false })} />
        <Switch rotulo="Tema pelo horário (claro das 6h às 18h)" ligado={!!aj.dinamico} mudar={(v) => salvar({ dinamico: v })} />
        <div className="flex items-center justify-between gap-2">Tamanho da interface
          <span className="flex items-center gap-2">
            <button aria-label="Diminuir" onClick={() => salvar({ escala: Math.max(80, escala - 10) })} className="size-9 rounded-full bg-black/5 text-sm dark:bg-white/10">A−</button>
            <b className="w-12 text-center">{escala}%</b>
            <button aria-label="Aumentar" onClick={() => salvar({ escala: Math.min(130, escala + 10) })} className="size-9 rounded-full bg-black/5 text-lg dark:bg-white/10">A+</button>
          </span>
        </div>
        <button onClick={() => ativarPush().then(setPermissao).catch((e) => alert(e.message))} className="text-blue-500">{permissao === 'granted' ? 'Notificações ativas · registrar de novo' : 'Ativar notificações neste aparelho'}</button>
        {permissao === 'denied' && <p className="text-sm opacity-60">As notificações estão bloqueadas nas configurações do navegador.</p>}
      </section>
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
