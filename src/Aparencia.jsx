import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import './janela.css'

// como é no Mac: menu translúcido e página sólida
const PADRAO = { transparencia: 28, pagina: 0 }
const MAXIMO = 70
const ref = () => doc(db, 'usuarios', auth.currentUser.uid, 'config', 'ajustes')
const ouvintes = new Set()
let atual = PADRAO
let parar

function aplicar(d) {
  atual = { transparencia: d?.transparencia ?? PADRAO.transparencia, pagina: d?.pagina ?? PADRAO.pagina }
  const estilo = document.documentElement.style
  estilo.setProperty('--vidro', `${100 - atual.transparencia}%`)
  estilo.setProperty('--vidro-pagina', `${100 - atual.pagina}%`)
  ouvintes.forEach((f) => f(atual))
}

onAuthStateChanged(auth, (u) => {
  parar?.()
  parar = u ? onSnapshot(ref(), (s) => aplicar(s.data()), console.error) : null
})

export default function Aparencia() {
  const [valor, setValor] = useState(atual)
  useEffect(() => {
    ouvintes.add(setValor)
    return () => { ouvintes.delete(setValor) }
  }, [])
  const salvar = (d) => setDoc(ref(), d, { merge: true }).catch((e) => alert(`Não foi possível salvar: ${e.code}`))
  const mudou = valor.transparencia !== PADRAO.transparencia || valor.pagina !== PADRAO.pagina
  return (
    <section className="cartao space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Transparência</h2>
        <button disabled={!mudou} onClick={() => { aplicar(PADRAO); salvar(PADRAO) }} className="text-sm text-blue-500 disabled:opacity-40">{mudou ? '↺ Padrão do Mac' : '✓ Padrão do Mac'}</button>
      </div>
      {[['transparencia', 'Menu e janela'], ['pagina', 'Página']].map(([campo, rotulo]) => (
        <label key={campo} className="block text-sm">
          <span className="flex justify-between">{rotulo}<span className="opacity-50">{valor[campo]}%</span></span>
          <input type="range" min="0" max={MAXIMO} value={valor[campo]} onChange={(e) => aplicar({ ...atual, [campo]: +e.target.value })} onPointerUp={() => salvar({ [campo]: atual[campo] })} onKeyUp={() => salvar({ [campo]: atual[campo] })} className="w-full accent-blue-500" />
          <span aria-hidden="true" className="relative block h-4 text-[10px] opacity-50">
            <span className="absolute -translate-x-1/2" style={{ left: `calc(${(PADRAO[campo] / MAXIMO) * 100}% + ${8 - (PADRAO[campo] / MAXIMO) * 16}px)` }}>▲</span>
          </span>
        </label>
      ))}
      <p className="text-xs opacity-50">▲ marca o padrão.</p>
    </section>
  )
}
