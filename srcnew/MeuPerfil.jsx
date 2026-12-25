import { useEffect, useState } from 'react'
import Mural from './Mural'
import { useLista } from './data'
import { reduzir } from './utils/reduzir'

export default function MeuPerfil({ aj, salvar, nome, user }) {
  const mural = useLista('casal/dados/mural')
  const perfis = useLista('casal/dados/perfis')
  const [ver, setVer] = useState(user.uid)
  const outros = perfis.itens.filter((p) => p.id !== user.uid)
  const outro = outros.find((p) => p.id === ver)
  // abrir o perfil marca os bilhetes do outro como lidos
  useEffect(() => {
    if (outro) return
    const ultimo = Math.max(0, ...mural.itens.filter((m) => m.de !== user.uid && (!m.para || m.para === user.uid)).map((m) => m.criado?.toMillis() || 0))
    if (ultimo > (aj.lidoMural || 0)) salvar({ lidoMural: ultimo })
  }, [mural.itens, aj.lidoMural, user.uid, salvar, outro])
  const trocar = async (e) => e.target.files[0] && salvar({ foto: await reduzir(e.target.files[0], 200) })
  return (
    <div className="space-y-5">
      {!!outros.length && (
        <div className="flex rounded-xl bg-black/10 p-1 dark:bg-white/10">
          {[{ id: user.uid, nome: 'Meu perfil' }, ...outros].map((p) => (
            <button key={p.id} aria-pressed={ver === p.id} onClick={() => setVer(p.id)} className={`flex-1 rounded-lg py-1.5 text-sm font-medium ${ver === p.id ? 'bg-white shadow dark:bg-white/20' : 'opacity-70'}`}>{p.nome || 'Sem nome'}</button>
          ))}
        </div>
      )}
      {outro ? (
        <section className="cartao flex flex-col items-center gap-2">
          <img src={outro.foto || undefined} alt={`Foto de ${outro.nome}`} referrerPolicy="no-referrer" className="size-24 rounded-full object-cover" />
          <h2 className="text-xl font-semibold">{outro.nome}</h2>
        </section>
      ) : <section className="cartao flex flex-col items-center gap-4 sm:flex-row">
        <label className="shrink-0 text-center text-sm text-blue-500">
          <img src={aj.foto || user.photoURL} alt="Sua foto" referrerPolicy="no-referrer" className="mx-auto mb-1 size-24 rounded-full object-cover" />
          Trocar foto
          <input type="file" accept="image/*" className="hidden" onChange={trocar} />
        </label>
        <div className="w-full min-w-0 space-y-1">
          <input key={nome} defaultValue={nome} aria-label="Seu nome" className="campo" onBlur={(e) => e.target.value.trim() && salvar({ nome: e.target.value.trim() })} />
          <p className="truncate text-sm opacity-60">{user.email}</p>
        </div>
      </section>}
      <section>
        <h2 className="mb-2 font-semibold">{outro ? `Deixe um bilhete para ${outro.nome}` : 'Bilhetes para você'}</h2>
        <Mural key={ver} nome={nome} dono={outro?.id ?? user.uid} />
      </section>
      {!outros.length && <p className="text-sm opacity-60">O outro perfil aparece aqui depois que a outra pessoa abrir o app atualizado.</p>}
    </div>
  )
}
