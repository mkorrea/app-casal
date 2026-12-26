// submenu: [cor, descrição, ícone]
const INFO = {
  Compras: ['#30b158', 'Listas de mercado e outras', 'M3 4h2.500l2 11h10l2.500-8H6.500M9 20h.010M17 20h.010'],
  Contas: ['#14b8a6', 'Vencimentos e pagamentos', 'M5 3h14v18l-3.500-2-3.500 2-3.500-2L5 21V3Zm4 6h6M9 13h6'],
  Tarefas: ['#0a84ff', 'Quadro de afazeres', 'M4 12l5 5L20 6'],
  Agenda: ['#ff453a', 'Compromissos e lembretes', 'M4 6h16v15H4V6Zm0 5h16M8 3v5M16 3v5'],
  Notas: ['#ffb000', 'Anotações e ideias', 'M5 3h10l4 4v14H5V3Zm4 9h6M9 16h6'],
  Interesses: ['#ff375f', 'Desejos e preços', 'M12 3l2.700 5.800 6.300.7-4.700 4.3 1.3 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.7Z'],
  Receitas: ['#ff9f0a', 'Pratos por refeição', 'M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6ZM2 10h20M9 3v3M15 3v3'],
  Ingredientes: ['#5e5ce6', 'Base de calorias', 'M8 3h8v4l2 3v11H6V10l2-3V3Zm-2 11h12'],
}

// cabeçalho e grupos de cada área, no formato dos Ajustes do Sistema do macOS
const AREAS = [
  { chave: 'Contas', nome: 'Casal', cor: '#ff375f', texto: 'O que vocês organizam juntos: compras, contas, tarefas, agenda e notas.', icone: 'M12 20s-8-4.800-8-10.600a4.200 4.200 0 0 1 8-1.800 4.200 4.200 0 0 1 8 1.800C20 15.200 12 20 12 20Z', grupos: [['Compras', 'Contas'], ['Tarefas', 'Agenda', 'Notas']] },
  { chave: 'Interesses', nome: 'Pessoal', cor: '#5e5ce6', texto: 'Seu espaço: tarefas, anotações e o que você quer comprar.', icone: 'M12 11a3.800 3.800 0 1 0 0-7.600 3.800 3.800 0 0 0 0 7.600ZM4.500 20.500c.6-4 3.6-6 7.500-6s6.9 2 7.500 6', grupos: [['Tarefas', 'Notas'], ['Interesses']] },
  { chave: 'Receitas', nome: 'Fitness', cor: '#30b158', texto: 'Receitas e a base de ingredientes com calorias.', icone: 'M3 10v4M6.500 7v10M6.500 12h11M17.500 7v10M21 10v4', grupos: [['Receitas', 'Ingredientes']] },
]

const Icone = ({ cor, d, classe }) => (
  <span style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${cor} 68%, white), ${cor})` }} className={`grid shrink-0 place-items-center text-white shadow-sm ${classe}`}>
    <svg viewBox="0 0 24 24" className="size-[62%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  </span>
)

export default function MenuArea({ abas, abrir }) {
  const area = AREAS.find((a) => abas.includes(a.chave))
  const grupos = area ? area.grupos.map((g) => g.filter((n) => abas.includes(n))) : [abas]
  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      {area && (
        <div className="cartao flex flex-col items-center !py-6 text-center">
          <Icone cor={area.cor} d={area.icone} classe="size-16 rounded-2xl" />
          <h2 className="mt-3 text-xl font-bold">{area.nome}</h2>
          <p className="max-w-sm text-[13px] opacity-60">{area.texto}</p>
        </div>
      )}
      {grupos.map((grupo, n) => (
        <ul key={n} className="cartao overflow-hidden !p-0">
          {grupo.map((nome, i) => {
            const [cor, texto, icone] = INFO[nome] || ['#8e8e93', '', 'M5 12h14']
            return (
              <li key={nome}>
                <button onClick={() => abrir(nome)} className="flex w-full items-center gap-3 pl-3 text-left hover:bg-black/5 active:bg-black/10 dark:hover:bg-white/10">
                  <Icone cor={cor} d={icone} classe="size-7 rounded-[7px]" />
                  <span className={`flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-3 ${i ? 'border-t border-current/10' : ''}`}>
                    <span className="text-sm">{nome}</span>
                    <span className="ml-auto truncate text-[13px] opacity-45">{texto}</span>
                    <span aria-hidden="true" className="opacity-35">›</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      ))}
    </div>
  )
}
