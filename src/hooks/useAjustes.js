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
    document.documentElement.dataset.tema = aj.tema
  }, [aj.tema])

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