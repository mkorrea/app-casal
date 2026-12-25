import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from './firebase'

export function useLista(caminho) {
  const [itens, setItens] = useState([])
  const [erro, setErro] = useState('')
  useEffect(() => !caminho ? undefined : onSnapshot(collection(db, caminho), (s) => {
    setItens(s.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }))
      .sort((a, b) => (a.criado?.seconds || 0) - (b.criado?.seconds || 0)))
  }, (e) => setErro(e.code)), [caminho])
  return {
    itens, erro,
    add: (d) => addDoc(collection(db, caminho), { ...d, criado: serverTimestamp() }),
    salvar: (id, d) => setDoc(doc(db, caminho, id), d, { merge: true }),
    set: (id, d) => updateDoc(doc(db, caminho, id), d),
    del: (id) => deleteDoc(doc(db, caminho, id)),
  }
}

const CATEGORIAS = {
  Hortifruti: 'banana maca tomate cebola alho batata alface cenoura limao laranja fruta verdura manga mamao coentro',
  'Carnes e ovos': 'carne frango peixe ovo linguica presunto atum',
  Laticínios: 'leite queijo iogurte manteiga requeijao',
  Mercearia: 'arroz feijao macarrao acucar sal cafe oleo azeite farinha aveia biscoito molho cuscuz',
  Padaria: 'pao bolo torrada',
  Bebidas: 'suco agua refrigerante cha',
  Limpeza: 'sabao detergente amaciante desinfetante esponja sanitaria',
  Higiene: 'shampoo sabonete papel creme desodorante condicionador',
}

export function categoria(nome) {
  const palavras = nome.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/\s+/)
  for (const p of palavras) {
    for (const [cat, lista] of Object.entries(CATEGORIAS)) {
      if (lista.split(' ').some((k) => p === k || p === k + 's' || p === k + 'es')) return cat
    }
  }
  return 'Outros'
}
export const NOMES_CATEGORIAS = [...Object.keys(CATEGORIAS), 'Outros']
