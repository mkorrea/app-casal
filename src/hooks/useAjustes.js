import { useEffect, useState } from 'react'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const criarPadrao = () => ({
  fundo: '0',
  tema: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
})

export function useAjustes(uid) {
  const [aj, setAj] = useState(criarPadrao)
  const [carregado, setCarregado] = useState(null)

  useEffect(() => {
    if (!uid) return

    return onSnapshot(
      doc(db, 'usuarios', uid, 'config', 'ajustes'),
      (s) => { setAj({ ...criarPadrao(), ...s.data() }); setCarregado(uid) },
      () => setCarregado(uid)
    )
  }, [uid])

  useEffect(() => {
    const aplicar = () => {
      const h = new Date().getHours()
      document.documentElement.dataset.tema = aj.dinamico ? (h >= 6 && h < 18 ? 'light' : 'dark') : aj.tema
    }
    aplicar()
    const t = setInterval(aplicar, 60000)
    return () => clearInterval(t)
  }, [aj.tema, aj.dinamico])

  useEffect(() => {
    document.documentElement.style.fontSize = `${aj.escala || 100}%`
  }, [aj.escala])

  const salvar = (d) => {
    if (!uid) return

    return setDoc(
      doc(db, 'usuarios', uid, 'config', 'ajustes'),
      d,
      { merge: true }
    ).catch((e) => alert(`Não foi possível salvar: ${e.code}`))
  }

  return [aj, salvar, carregado === uid]
}