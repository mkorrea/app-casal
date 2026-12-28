import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const mod = /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl+'

// menu do botão direito no estilo macOS. Shift + botão direito abre o do navegador
export default function MenuContexto({ ir, max, maximizar, minimizar }) {
  const [menu, setMenu] = useState(null)
  const caixa = useRef(null)

  useEffect(() => {
    const abrir = (e) => {
      if (e.defaultPrevented || e.shiftKey || window.matchMedia('(pointer: coarse)').matches) return
      e.preventDefault()
      const campo = e.target.closest('textarea, input:not([type]), input[type=text], input[type=search], input[type=url], input[type=number], [contenteditable=true]')
      campo?.focus()
      const selecao = campo ? campo.value?.slice(campo.selectionStart ?? 0, campo.selectionEnd ?? 0) : window.getSelection().toString()
      setMenu({ x: e.clientX, y: e.clientY, campo, selecao, link: e.target.closest('a[href]')?.href })
    }
    const fechar = (e) => !caixa.current?.contains(e?.target) && setMenu(null)
    const tecla = (e) => e.key === 'Escape' && setMenu(null)
    const sumir = () => setMenu(null)
    document.addEventListener('contextmenu', abrir)
    document.addEventListener('pointerdown', fechar)
    document.addEventListener('keydown', tecla)
    document.addEventListener('wheel', fechar)
    window.addEventListener('blur', sumir)
    window.addEventListener('resize', sumir)
    return () => {
      document.removeEventListener('contextmenu', abrir)
      document.removeEventListener('pointerdown', fechar)
      document.removeEventListener('keydown', tecla)
      document.removeEventListener('wheel', fechar)
      window.removeEventListener('blur', sumir)
      window.removeEventListener('resize', sumir)
    }
  }, [])

  // mantém o menu dentro da tela
  useLayoutEffect(() => {
    const el = caixa.current
    if (!el) return
    el.style.left = `${Math.max(8, Math.min(menu.x, window.innerWidth - el.offsetWidth - 8))}px`
    el.style.top = `${Math.max(8, Math.min(menu.y, window.innerHeight - el.offsetHeight - 8))}px`
  }, [menu])

  if (!menu) return null
  const { campo, selecao, link } = menu
  const copiar = () => navigator.clipboard.writeText(selecao)
  const recortar = () => document.execCommand('cut')
  const colar = () => navigator.clipboard.readText().then((t) => { campo.focus(); document.execCommand('insertText', false, t) }).catch(() => alert(`Use ${mod}V para colar.`))

  // cada item: [rótulo, ação, atalho, desativado]; null é uma divisória
  const itens = [
    ...(link ? [['Abrir link em nova aba', () => window.open(link, '_blank', 'noopener')], ['Copiar link', () => navigator.clipboard.writeText(link)], null] : []),
    ...(campo ? [
      ['Recortar', recortar, `${mod}X`, !selecao],
      ['Copiar', copiar, `${mod}C`, !selecao],
      ['Colar', colar, `${mod}V`],
      ['Selecionar tudo', () => campo.select?.(), `${mod}A`],
    ] : selecao ? [
      ['Copiar', copiar, `${mod}C`],
      [`Buscar “${selecao.slice(0, 18)}${selecao.length > 18 ? '…' : ''}” no Google`, () => window.open(`https://www.google.com/search?q=${encodeURIComponent(selecao)}`, '_blank', 'noopener')],
    ] : [
      ['Início', () => ir('inicio')],
      ['Organizar', () => ir('casal')],
      ['Cinema', () => ir('cinema')],
      ['Mensagens', () => ir('perfil')],
      null,
      [max ? 'Restaurar janela' : 'Maximizar janela', maximizar],
      ['Minimizar', minimizar],
      null,
      ['Mudar fundo de tela…', () => ir('ajustes')],
      ['Recarregar', () => window.location.reload(), `${mod}R`],
    ]),
  ]

  return createPortal(
    <div ref={caixa} role="menu" onMouseDown={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()} className="fixed z-100 min-w-56 rounded-xl border border-black/10 bg-white/75 p-1.5 text-[13px] text-neutral-900 shadow-2xl backdrop-blur-2xl backdrop-saturate-150 select-none dark:border-white/15 dark:bg-neutral-800/75 dark:text-white">
      {itens.map((item, i) => item ? (
        <button key={item[0]} role="menuitem" disabled={item[3]} onClick={() => { setMenu(null); item[1]() }} className="group flex w-full items-center gap-6 rounded-md px-2.5 py-1 text-left hover:bg-[#0a84ff] hover:text-white disabled:pointer-events-none disabled:opacity-30">
          <span className="mr-auto whitespace-nowrap">{item[0]}</span>
          {item[2] && <span className="opacity-40 group-hover:opacity-80">{item[2]}</span>}
        </button>
      ) : <hr key={i} className="mx-2.5 my-1 border-black/10 dark:border-white/15" />)}
    </div>,
    document.body,
  )
}
