// import { useCallback, useEffect, useState } from 'react'
// import { GoogleAuthProvider, reauthenticateWithPopup } from 'firebase/auth'
// import { auth } from './firebase'

// export function useGoogle() {
//   const [eventos, setEventos] = useState([])
//   const [erro, setErro] = useState('')
//   const chave = `agenda-${auth.currentUser.uid}`
//   const buscar = useCallback(async () => {
//     const token = sessionStorage.getItem(chave)
//     if (!token) return
//     const inicio = new Date(Date.now() - 30 * 864e5).toISOString()
//     const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=500&timeMin=${inicio}`, { headers: { Authorization: `Bearer ${token}` } })
//     if (!r.ok) {
//       sessionStorage.removeItem(chave)
//       return setErro(`Conecte de novo (erro ${r.status}).`)
//     }
//     const { items = [] } = await r.json()
//     setErro('')
//     setEventos(items.map((e) => {
//       const d = e.start.dateTime && new Date(e.start.dateTime)
//       return { id: 'g' + e.id, google: true, link: e.htmlLink, titulo: e.summary || '(sem título)', data: d ? d.toLocaleDateString('sv') : e.start.date, hora: d ? d.toTimeString().slice(0, 5) : '' }
//     }))
//   }, [chave])
//   useEffect(() => { buscar() }, [buscar])
//   const conectar = async () => {
//     const p = new GoogleAuthProvider()
//     p.addScope('https://www.googleapis.com/auth/calendar.readonly')
//     try {
//       const r = await reauthenticateWithPopup(auth.currentUser, p)
//       sessionStorage.setItem(chave, GoogleAuthProvider.credentialFromResult(r).accessToken)
//       await buscar()
//     } catch (e) { setErro(`Não foi possível conectar: ${e.code || e.message}`) }
//   }
//   return { eventos, erro, conectar }
// }
