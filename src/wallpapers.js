// Coloque suas imagens em public/wallpapers/ e liste os nomes aqui
const IMAGENS = [
  // 'praia.jpg',
  // 'nos-dois.jpg',
  'catalina-manha.png',
  'catalina-dia.png',
  'catalina-tarde.png',
  'mountains.jpg',
  'mojave.jpg',
  'road-mountains.jpg',
  'coastline.jpg',
  'big-sur.jpg',
  'city-ocean.jpg',
  'harrison.jpg',
  'cliff-sun.jpg',
  'our-ap.png',
  'our-kitchen.png',
  'cold-memi.jpeg',
  'christmas-memi.jpeg',
  'abstract-mobile.jpeg',
  'iphone.jpeg',
]

export const FUNDOS = {
  0: 'url("/wallpapers/neon-bg.png") center/cover no-repeat',
  1: 'radial-gradient(at 20% 10%,#ff9a9e,transparent 50%),radial-gradient(at 80% 30%,#a18cd1,transparent 55%),radial-gradient(at 40% 90%,#84fab0,transparent 55%),#8ec5fc',
  2: 'radial-gradient(at 10% 80%,#ff6a88,transparent 55%),radial-gradient(at 90% 10%,#ffd26f,transparent 55%),#f79d7e',
  3: 'radial-gradient(at 80% 80%,#0a84ff,transparent 55%),radial-gradient(at 10% 20%,#5e2b97,transparent 55%),#0b1d3a',
  ...Object.fromEntries(IMAGENS.map((n) => [n, `url("/wallpapers/${n}") center/cover no-repeat, linear-gradient(135deg,#7f9cc4,#c4b0d6)`])),
}
