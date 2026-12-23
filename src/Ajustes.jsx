
import { useState } from 'react'
import { reduzir } from './utils/reduzir'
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

export function TelaAjustes({ aj, salvar, nome, sair }) {
  const foto = (campo, max) => async (e) => e.target.files[0] && salvar({ [campo]: await reduzir(e.target.files[0], max) })
  return (
    <div className="space-y-4">
      <section className="cartao space-y-2">
        <h2 className="font-semibold">Perfil</h2>
        <input key={nome} defaultValue={nome} aria-label="Nome" className="campo" onBlur={(e) => salvar({ nome: e.target.value.trim() })} />
        <label className="block text-blue-500">Trocar foto<input type="file" accept="image/*" className="hidden" onChange={foto('foto', 200)} /></label>
      </section>
      <section className="cartao flex gap-2">
        {[['light', 'Claro'], ['dark', 'Escuro']].map(([v, t]) => <button key={v} onClick={() => salvar({ tema: v })} className={`flex-1 rounded-lg py-2 ${aj.tema === v ? 'bg-blue-500 text-white' : ''}`}>{t}</button>)}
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
