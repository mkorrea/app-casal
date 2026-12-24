import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'
import { getAuth } from 'firebase-admin/auth'

if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) })
const dados = getFirestore().collection('casal').doc('dados')

async function umaVez(chave, titulo, corpo, menos) {
  try { await dados.collection('enviados').doc(chave).create({ em: new Date() }) } catch { return }
  const aparelhos = (await dados.collection('tokens').get()).docs.filter((d) => d.data().uid !== menos)
  if (!aparelhos.length) return
  const r = await getMessaging().sendEachForMulticast({ tokens: aparelhos.map((d) => d.data().token), data: { titulo, corpo, tag: chave }, webpush: { headers: { Urgency: 'high' } } })
  await Promise.all(r.responses.map((x, i) => x.error?.code === 'messaging/registration-token-not-registered' && aparelhos[i].ref.delete()))
}

async function lembretes() {
  const agora = Date.now()
  const brasilia = (t) => new Date(t - 3 * 36e5).toISOString()
  const hoje = brasilia(agora).slice(0, 10)
  const amanha = brasilia(agora + 864e5).slice(0, 10)
  const diurno = +brasilia(agora).slice(11, 13) >= 9
  const buscar = async (c, campo) => (await dados.collection(c).where(campo, 'in', [hoje, amanha]).get()).docs.map((d) => ({ id: d.id, ...d.data() }))
  for (const e of await buscar('agenda', 'data')) {
    const falta = e.hora ? (Date.parse(`${e.data}T${e.hora}:00-03:00`) - agora) / 60000 : null
    if (falta !== null && falta <= 0 && falta > -15) await umaVez(`${e.id}-${e.data}-agora`, e.titulo, 'É agora')
    else if (falta > 0 && falta <= 60) await umaVez(`${e.id}-${e.data}-antes`, e.titulo, `Hoje às ${e.hora}`)
    else if (diurno && e.data === amanha) await umaVez(`${e.id}-${e.data}-vespera`, e.titulo, 'Amanhã')
    else if (diurno && !e.hora && e.data === hoje) await umaVez(`${e.id}-${e.data}-dia`, e.titulo, 'Hoje')
  }
  if (!diurno) return
  for (const c of await buscar('contas', 'vencimento')) {
    const quando = c.vencimento === hoje ? 'hoje' : 'amanhã'
    if (!c.paga) await umaVez(`${c.id}-${c.vencimento}-${quando}`, c.nome, `Conta vence ${quando}`)
  }
}

export default async function handler(req, res) {
  const chave = (req.headers.authorization || '').replace('Bearer ', '')
  if (process.env.CRON_SECRET && chave === process.env.CRON_SECRET) {
    await lembretes()
    return res.status(200).json({ ok: true })
  }
  try {
    const user = await getAuth().verifyIdToken(chave)
    if (!process.env.EMAILS.toLowerCase().split(',').includes(user.email.toLowerCase())) throw new Error('sem acesso')
    const m = (await dados.collection('mural').doc(req.body.id).get()).data()
    if (m?.de === user.uid) await umaVez(`mural-${req.body.id}`, `Bilhete de ${m.nome}`, m.texto, user.uid)
    res.status(200).json({ ok: true })
  } catch {
    res.status(401).json({ ok: false })
  }
}
