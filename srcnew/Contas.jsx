import { useState } from 'react'
import { useLista } from './data'
import { Folha } from './Fitness'
import Numero from './Numero'

const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const iso = (d) => d.toLocaleDateString('sv')
const seguinte = (v, dia) => {
  const [a, m] = v.split('-').map(Number)
  return iso(new Date(a, m, Math.min(dia, new Date(a, m + 1, 0).getDate())))
}

// [nome, valor muda todo mês]
const PRONTAS = [['Energia', true], ['Água', true], ['Gás', true], ['Cartão de crédito', true], ['Internet', false], ['Condomínio', false], ['Aluguel', false], ['Celular', false], ['Streaming', false]]

const CATEGORIAS = ['Casa', 'Cartão', 'Serviços', 'Assinaturas', 'Saúde', 'Transporte', 'Outros']
const FORMAS = ['Pix', 'Boleto', 'Cartão', 'Débito automático', 'Dinheiro']
const curta = (v) => v.split('-').reverse().slice(0, 2).join('/')

export default function Contas({ quem }) {
  const contas = useLista('casal/dados/contas')
  const [mes, setMes] = useState(() => iso(new Date()).slice(0, 7))
  const [edit, setEdit] = useState(null)
  const [apagar, setApagar] = useState(false)
  const doMes = contas.itens.filter((c) => c.vencimento.startsWith(mes)).sort((a, b) => a.vencimento.localeCompare(b.vencimento))
  const soma = (l) => l.reduce((s, c) => s + c.valor, 0)
  const total = soma(doMes)
  const pago = soma(doMes.filter((c) => c.paga))
  const [filtro, setFiltro] = useState('Todas')
  const [copiado, setCopiado] = useState('')
  const hoje = iso(new Date())
  const atrasada = (c) => !c.paga && c.vencimento < hoje
  const FILTROS = { Todas: () => true, 'A pagar': (c) => !c.paga, Atrasadas: atrasada, Pagas: (c) => c.paga }
  const visiveis = doMes.filter(FILTROS[filtro])
  const porCategoria = Object.entries(doMes.reduce((o, c) => ({ ...o, [c.categoria || 'Outros']: (o[c.categoria || 'Outros'] || 0) + c.valor }), {})).sort((a, b) => b[1] - a[1])
  const prazo = (c) => {
    if (c.paga) return `Paga${c.pagaEm ? ` em ${curta(c.pagaEm)}` : ''} por ${c.pagoPor}`
    const d = Math.round((new Date(`${c.vencimento}T00:00`) - new Date(`${hoje}T00:00`)) / 864e5)
    if (!d) return 'Vence hoje'
    const n = `${Math.abs(d)} ${Math.abs(d) === 1 ? 'dia' : 'dias'}`
    return d < 0 ? `Atrasada há ${n}` : `Vence ${curta(c.vencimento)}, em ${n}`
  }
  const [ano, num] = mes.split('-').map(Number)
  const mudar = (n) => setMes(iso(new Date(ano, num - 1 + n, 1)).slice(0, 7))
  const abrir = (c) => { setApagar(false); setEdit({ nome: '', valor: '', vencimento: iso(new Date()), mensal: false, variavel: false, ...c }) }
  const salvar = (e) => {
    e.preventDefault()
    const { id, ...d } = edit
    const dados = { ...d, valor: +d.valor || 0, dia: +d.vencimento.slice(8), serie: d.serie || `s${new Date().getTime()}`, paga: !!d.paga }
    if (id) contas.set(id, dados)
    else contas.add(dados)
    setEdit(null)
  }
  const pagar = (c) => {
    contas.set(c.id, { paga: !c.paga, pagoPor: c.paga ? '' : quem, pagaEm: c.paga ? '' : hoje })
    if (c.paga || !c.mensal) return
    const vencimento = seguinte(c.vencimento, c.dia)
    const id = `${c.serie}-${vencimento.slice(0, 7)}`
    const existe = contas.itens.some((x) => x.serie === c.serie && x.vencimento.startsWith(vencimento.slice(0, 7)))
    if (!existe) contas.salvar(id, { nome: c.nome, valor: c.variavel ? 0 : c.valor, variavel: !!c.variavel, vencimento, mensal: true, serie: c.serie, dia: c.dia, paga: false, categoria: c.categoria || '', forma: c.forma || '', obs: c.obs || '' })
  }
  return (
    <div className="space-y-4">
      <div className="cartao space-y-3">
        <div className="flex items-center justify-between">
          <button aria-label="Mês anterior" onClick={() => mudar(-1)} className="px-3 text-2xl">‹</button>
          <b className="first-letter:uppercase">{new Date(ano, num - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b>
          <button aria-label="Próximo mês" onClick={() => mudar(1)} className="px-3 text-2xl">›</button>
        </div>
        <div className="text-center"><small className="opacity-50">Falta pagar</small><b className="block text-4xl font-semibold tracking-tight">{brl(total - pago)}</b></div>
        <div className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"><div className="h-full bg-teal-500 duration-500" style={{ width: `${total ? (pago / total) * 100 : 0}%` }} /></div>
        <div className="flex justify-between text-sm opacity-60"><span>Pago {brl(pago)}</span><span>Total {brl(total)}</span></div>
        <div className="flex justify-between text-sm"><span className="opacity-60">{doMes.filter((c) => c.paga).length} de {doMes.length} contas pagas</span><span className={doMes.some(atrasada) ? 'text-red-500' : 'opacity-60'}>Atrasado {brl(soma(doMes.filter(atrasada)))}</span></div>
        {porCategoria.map(([nome, v]) => (
          <div key={nome} className="text-sm">
            <div className="flex justify-between"><span>{nome}</span><span>{brl(v)}</span></div>
            <div className="h-1 rounded-full bg-teal-500" style={{ width: `${total ? (v / total) * 100 : 0}%` }} />
          </div>
        ))}
      </div>
      <button onClick={() => abrir()} className="botao w-full">Nova conta</button>
      {contas.erro && <p role="alert" className="text-red-500">Erro: {contas.erro}</p>}
      <div className="flex flex-wrap gap-2">
        {Object.keys(FILTROS).map((f) => <button key={f} onClick={() => setFiltro(f)} className={`rounded-full px-3 py-1 text-sm ${filtro === f ? 'bg-teal-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>{f} ({doMes.filter(FILTROS[f]).length})</button>)}
      </div>
      {!!visiveis.length && (
        <ul className="cartao divide-y divide-current/10 !p-0">
          {visiveis.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4">
              <button aria-label={c.paga ? 'Marcar como não paga' : 'Marcar como paga'} onClick={() => pagar(c)} className={`grid size-6 shrink-0 place-items-center rounded-full border-2 text-xs text-white ${c.paga ? 'border-teal-500 bg-teal-500' : 'border-current/25'}`}>{c.paga && '✓'}</button>
              <button onClick={() => abrir(c)} className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left">
                <span className="min-w-0 flex-1">{c.nome}
                  <small className={`block ${atrasada(c) ? 'text-red-500' : 'opacity-60'}`}>{prazo(c)}</small>
                  <small className="block opacity-50">{[c.categoria, c.forma, c.mensal && 'mensal', c.obs].filter(Boolean).join(', ')}</small>
                </span>
                <b className={c.paga ? 'opacity-40' : ''}>{c.variavel && !c.valor ? 'A definir' : brl(c.valor)}</b>
              </button>
              {c.codigo && !c.paga && <button onClick={() => navigator.clipboard.writeText(c.codigo).then(() => setCopiado(c.id))} className="shrink-0 text-sm text-blue-500">{copiado === c.id ? 'Copiado' : 'Copiar código'}</button>}
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <Folha fechar={() => setEdit(null)}>
          <form onSubmit={salvar} className="clear-both space-y-3 pt-3">
            {!edit.id && (
              <div className="flex flex-wrap gap-2">
                {PRONTAS.map(([nome, variavel]) => <button type="button" key={nome} onClick={() => setEdit({ ...edit, nome, variavel, mensal: true })} className={`rounded-full px-3 py-1 text-sm ${edit.nome === nome ? 'bg-teal-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>{nome}</button>)}
              </div>
            )}
            <input required value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} placeholder="Nome da conta" className="campo" />
            <Numero rotulo="Valor (R$)" passo={10} valor={edit.valor} mudar={(valor) => setEdit({ ...edit, valor })} />
            <input required type="date" value={edit.vencimento} onChange={(e) => setEdit({ ...edit, vencimento: e.target.value })} aria-label="Vencimento" className="campo" />
            {[['categoria', 'Categoria', CATEGORIAS], ['forma', 'Forma de pagamento', FORMAS]].map(([campo, rotulo, opcoes]) => (
              <select key={campo} value={edit[campo] || ''} onChange={(e) => setEdit({ ...edit, [campo]: e.target.value })} aria-label={rotulo} className="campo">
                <option value="">{rotulo}</option>
                {opcoes.map((o) => <option key={o}>{o}</option>)}
              </select>
            ))}
            <input value={edit.codigo || ''} onChange={(e) => setEdit({ ...edit, codigo: e.target.value })} placeholder="Código do boleto ou Pix" className="campo" />
            <textarea value={edit.obs || ''} onChange={(e) => setEdit({ ...edit, obs: e.target.value })} placeholder="Observações" rows={2} className="campo" />
            <label className="flex items-center gap-2"><input type="checkbox" checked={edit.mensal} onChange={(e) => setEdit({ ...edit, mensal: e.target.checked })} className="size-5" />Repete todo mês</label>
            {edit.mensal && <label className="flex items-center gap-2"><input type="checkbox" checked={!!edit.variavel} onChange={(e) => setEdit({ ...edit, variavel: e.target.checked })} className="size-5" />O valor muda todo mês</label>}
            <button className="botao w-full">Salvar</button>
            {edit.id && <button type="button" onClick={() => { if (!apagar) return setApagar(true); contas.del(edit.id); setEdit(null) }} className="w-full text-red-500">{apagar ? 'Toque de novo para apagar' : 'Apagar conta'}</button>}
          </form>
        </Folha>
      )}
    </div>
  )
}
