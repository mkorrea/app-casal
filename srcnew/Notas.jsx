import { useState } from 'react'
import { useLista } from './data'
import { Folha } from './Fitness'
import Seletor from './Seletor'

const CATS = ['Geral', 'Casa', 'Trabalho', 'Ideias', 'Importante']

export default function Notas({ caminho, autor }) {
  const lista = useLista(caminho)
  const [filtro, setFiltro] = useState('Todas')
  const [nota, setNota] = useState(null)
  const [confirma, setConfirma] = useState(false)
  const abrir = (n) => { setNota({ titulo: '', texto: '', categoria: 'Geral', ...n }); setConfirma(false) }
  const falhou = (e) => alert(`Não foi possível salvar ou apagar: ${e.code}`)
  const salvar = () => {
    const d = { titulo: nota.titulo, texto: nota.texto, categoria: nota.categoria }
    ;(nota.id ? lista.set(nota.id, d) : lista.add({ ...d, autor })).catch(falhou)
    setNota(null)
  }
  const apagar = () => {
    if (!confirma) return setConfirma(true)
    lista.del(nota.id).catch(falhou)
    setNota(null)
  }
  const mudar = (campo) => (e) => setNota({ ...nota, [campo]: e.target.value })
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="flex-1"><Seletor valor={filtro} mudar={setFiltro} opcoes={['Todas', ...CATS]} /></div>
        <button onClick={() => abrir({})} className="botao">Nova nota</button>
      </div>
      {lista.erro && <p role="alert" className="text-red-500">Erro: {lista.erro}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {lista.itens.filter((n) => filtro === 'Todas' || (n.categoria || 'Geral') === filtro).map((n) => (
          <button key={n.id} onClick={() => abrir(n)} className="cartao text-left hover:-translate-y-1">
            <span className="text-xs font-semibold text-amber-600 uppercase">{n.categoria || 'Geral'}</span>
            <strong className="block">{n.titulo || 'Sem título'}</strong>
            <span className="line-clamp-3 wrap-break-words text-sm whitespace-pre-line opacity-70">{n.texto}</span>
            {n.autor && <span className="mt-2 block text-xs opacity-50">Adicionada por {n.autor}</span>}
          </button>
        ))}
      </div>
      {nota && (
        <Folha fechar={() => setNota(null)}>
          <div className="clear-both space-y-3 pt-3">
            <input value={nota.titulo} onChange={mudar('titulo')} placeholder="Título" className="campo font-semibold" />
            <Seletor valor={nota.categoria} mudar={(c) => setNota({ ...nota, categoria: c })} opcoes={CATS} />
            <textarea value={nota.texto} onChange={mudar('texto')} rows={8} placeholder="Escreva aqui" className="campo" />
            <button onClick={salvar} className="botao w-full">Salvar</button>
            {nota.id && <button onClick={apagar} className="w-full text-red-500">{confirma ? 'Toque de novo para apagar' : 'Apagar nota'}</button>}
          </div>
        </Folha>
      )}
    </div>
  )
}
