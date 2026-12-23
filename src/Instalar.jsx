import { useEffect, useState } from 'react'

let convite = null
const ouvintes = new Set()
const avisar = () => ouvintes.forEach((f) => f())
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); convite = e; avisar() })
window.addEventListener('appinstalled', () => { convite = null; avisar() })

const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
const instalado = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches

// compacto: botão do topo, só aparece quando dá para instalar
export default function Instalar({ compacto }) {
  const [, setVersao] = useState(0)
  useEffect(() => {
    const f = () => setVersao((v) => v + 1)
    ouvintes.add(f)
    return () => { ouvintes.delete(f) }
  }, [])
  const instalar = async () => {
    if (convite) {
      await convite.prompt()
      convite = null
      return avisar()
    }
    alert(ios ? 'No Safari: toque em Compartilhar e depois em “Adicionar à Tela de Início”.' : 'No Chrome ou Edge, use o ícone de instalar na barra de endereço ou o menu do navegador. No Safari do Mac: Arquivo > Adicionar ao Dock.')
  }
  if (compacto) {
    if (instalado() || !(convite || ios)) return null
    return <button onClick={instalar} className="mr-3 ml-auto rounded-full bg-blue-500 px-3.5 py-1.5 text-sm font-semibold text-white">↓ Instalar</button>
  }
  return (
    <section className="cartao flex items-center justify-between gap-3">
      <span><b>App do casal</b><small className="block opacity-60">{instalado() ? 'Você já está usando o app instalado' : 'Instale no celular ou no computador'}</small></span>
      <button onClick={instalar} className="botao">Instalar</button>
    </section>
  )
}
