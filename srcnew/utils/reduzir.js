export async function reduzir(arquivo, max) {
  const img = await createImageBitmap(arquivo)
  const k = Math.min(1, max / Math.max(img.width, img.height))

  const c = document.createElement('canvas')
  c.width = img.width * k
  c.height = img.height * k

  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)

  img.close()

  return c.toDataURL('image/jpeg', 0.7)
}