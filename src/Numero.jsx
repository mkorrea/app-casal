export default function Numero({ valor, mudar, passo = 1, rotulo, name }) {
  const ir = (d) => mudar(String(Math.max(0, +((+valor || 0) + d).toFixed(2))))
  const botao = 'size-9 shrink-0 rounded-lg bg-blue-500/15 text-xl text-blue-500 active:scale-90'
  return (
    <div className="campo flex items-center gap-1 p-1.25!">
      <button type="button" aria-label="Diminuir" onClick={() => ir(-passo)} className={botao}>−</button>
      <input name={name} inputMode="decimal" value={valor} placeholder={rotulo} aria-label={rotulo} onChange={(e) => mudar(e.target.value.replace(',', '.').replace(/[^\d.]/g, ''))} className="w-full min-w-0 bg-transparent text-center font-semibold outline-none" />
      <button type="button" aria-label="Aumentar" onClick={() => ir(passo)} className={botao}>+</button>
    </div>
  )
}
