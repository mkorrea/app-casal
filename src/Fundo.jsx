
import { useEffect, useState } from 'react'

// Mostra o degradê até a imagem carregar, depois faz a transição
export default function Fundo({ valor }) {
  const [pronto, setPronto] = useState('')

  const url = valor.match(/url\("?([^")]+)"?\)/)?.[1]

  useEffect(() => {
    if (!url) return

    const img = new Image()

    img.onload = img.onerror = () => setPronto(valor)
    img.src = url

    return () => {
      img.onload = null
      img.onerror = null
    }
  }, [valor, url])

  const fundoAtual = url ? pronto : valor

  return (
    <>
      <div className="aurora fixed inset-0 -z-20" />

      {fundoAtual && (
        <div
          key={fundoAtual}
          className="fundo-entra fixed inset-0 -z-10"
          style={{ background: fundoAtual }}
        />
      )}
    </>
  )
}
