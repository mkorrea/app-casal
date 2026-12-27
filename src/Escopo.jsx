import { Fragment, useState } from 'react'
import { useLista } from './data'
import { auth } from './firebase'

const Foto = ({ url, classe = '' }) => url
  ? <img src={url} alt="" referrerPolicy="no-referrer" className={`size-5 rounded-full object-cover ring-2 ring-white dark:ring-neutral-600 ${classe}`} />
  : <span className={`size-5 rounded-full bg-neutral-400 ring-2 ring-white dark:ring-neutral-600 ${classe}`} />

// seletor "Nós / Eu" no estilo iOS; o que é "Eu" fica em usuarios/{uid}
export default function Escopo({ pagina, inicial = 'casal', children }) {
  const uid = auth.currentUser.uid
  const perfis = useLista('casal/dados/perfis')
  const [escopo, setEscopo] = useState(() => localStorage.getItem(`escopo-${pagina}`) || inicial)
  const mudar = (v) => { setEscopo(v); localStorage.setItem(`escopo-${pagina}`, v) }
  const eu = perfis.itens.find((p) => p.id === uid)
  const outro = perfis.itens.find((p) => p.id !== uid)
  const opcoes = [
    ['casal', 'Nós', <span key="f" className="flex"><Foto url={eu?.foto} /><Foto url={outro?.foto} classe="-ml-2" /></span>],
    ['eu', 'Eu', <Foto key="f" url={eu?.foto} />],
  ]
  return (
    <>
      <div role="radiogroup" aria-label="Mostrar" className="relative mx-auto mb-4 grid w-56 shrink-0 grid-cols-2 rounded-full bg-black/10 p-1 dark:bg-white/10">
        <span aria-hidden="true" className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white shadow transition-transform duration-300 dark:bg-white/20 ${escopo === 'eu' ? 'translate-x-full' : ''}`} />
        {opcoes.map(([v, rotulo, fotos]) => (
          <button key={v} role="radio" aria-checked={escopo === v} onClick={() => mudar(v)} className={`relative flex items-center justify-center gap-2 py-1 text-sm ${escopo === v ? 'font-semibold' : 'opacity-60'}`}>{fotos}{rotulo}</button>
        ))}
      </div>
      <Fragment key={escopo}>{children(escopo === 'eu' ? `usuarios/${uid}` : 'casal/dados', escopo === 'eu')}</Fragment>
    </>
  )
}
