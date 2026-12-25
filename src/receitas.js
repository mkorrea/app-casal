// kcal aproximadas por 100 g
export const INGREDIENTES = Object.fromEntries(`Ovo:143,Peito de frango:159,Patinho moído:219,Tilápia:128,Atum em água:116,Arroz integral cozido:124,Arroz branco cozido:128,Feijão cozido:76,Batata-doce cozida:77,Mandioca cozida:125,Macarrão integral cozido:124,Cuscuz cozido:113,Aveia:394,Goma de tapioca:240,Pão integral:253,Banana:98,Maçã:56,Morango:30,Mamão:40,Abacate:96,Tomate:15,Alface:11,Brócolis:25,Cenoura:34,Abobrinha:15,Cebola:39,Iogurte natural:51,Leite desnatado:35,Queijo minas:264,Ricota:140,Requeijão light:180,Whey:400,Cacau em pó:228,Mel:309,Azeite:884,Pasta de amendoim:590,Chia:486`
  .split(',').map((x) => { const [n, k] = x.split(':'); return [n, +k] }))

export const TIPOS = ['Café da manhã', 'Almoço', 'Lanche', 'Janta', 'Sobremesa']

// const r = (id, tipo, emoji, nome, porcoes, minutos, itens, preparo) => ({
//   id, tipo, emoji, nome, porcoes, minutos, preparo,
//   ingredientes: itens.split(',').map((x) => {
//     const [n, g] = x.split(':')
//     if (n === 'Ovo') return { nome: n, g: g / 50, un: 'un', kcal: (70 * g) / 50 }
//     return { nome: n, g: +g, un: 'g', kcal: (INGREDIENTES[n] * g) / 100 }
//   }),
// })

export const RECEITAS = [
  // r('b1', TIPOS[0], '🥞', 'Panqueca de banana', 1, 10, 'Banana:90,Ovo:100,Aveia:30', 'Amasse a banana.\nMisture os ovos e a aveia.\nDoure em frigideira antiaderente, 2 minutos de cada lado.'),
  // r('b2', TIPOS[0], '🌽', 'Cuscuz com ovo e queijo', 1, 15, 'Cuscuz cozido:150,Ovo:100,Queijo minas:30', 'Prepare o cuscuz no vapor.\nFaça os ovos mexidos.\nSirva com o queijo em cubos.'),
  // r('a1', TIPOS[1], '🍗', 'Frango, arroz e brócolis', 2, 30, 'Peito de frango:300,Arroz integral cozido:240,Brócolis:200,Azeite:10', 'Tempere o frango com sal, alho e limão.\nGrelhe no azeite até cozinhar por dentro.\nCozinhe o brócolis no vapor por 5 minutos.\nMonte com o arroz.'),
  // r('a2', TIPOS[1], '🍠', 'Carne com batata-doce', 2, 35, 'Patinho moído:250,Batata-doce cozida:300,Tomate:100,Cebola:50', 'Refogue a cebola e a carne até dourar.\nJunte o tomate e cozinhe por 10 minutos.\nSirva sobre a batata-doce amassada.'),
  // r('l1', TIPOS[2], '🍓', 'Iogurte com morango e chia', 1, 5, 'Iogurte natural:170,Morango:80,Chia:10,Mel:10', 'Coloque o iogurte no pote.\nCubra com morango, chia e mel.'),
  // r('l2', TIPOS[2], '🥪', 'Sanduíche de atum', 1, 10, 'Pão integral:50,Atum em água:60,Requeijão light:20,Alface:20,Cenoura:30', 'Escorra o atum.\nMisture com o requeijão e a cenoura ralada.\nMonte no pão com a alface.'),
  // r('j1', TIPOS[3], '🍳', 'Omelete de legumes', 1, 15, 'Ovo:150,Abobrinha:60,Tomate:60,Queijo minas:30', 'Pique os legumes.\nBata os ovos e misture tudo.\nCozinhe em fogo baixo com tampa e dobre.'),
  // r('j2', TIPOS[3], '🐟', 'Tilápia com legumes', 2, 30, 'Tilápia:300,Abobrinha:200,Cenoura:150,Azeite:10', 'Tempere a tilápia com sal e limão.\nCorte os legumes em fatias finas.\nAsse tudo com azeite a 200 °C por 20 a 25 minutos.'),
  // r('s1', TIPOS[4], '🍫', 'Mousse de cacau', 2, 10, 'Abacate:200,Cacau em pó:15,Mel:30,Leite desnatado:50', 'Bata tudo no liquidificador até ficar liso.\nLeve à geladeira por 1 hora.'),
  // r('s2', TIPOS[4], '🍨', 'Sorvete de banana', 2, 10, 'Banana:200,Cacau em pó:10,Pasta de amendoim:15', 'Congele a banana em rodelas por pelo menos 4 horas.\nBata com o cacau até ficar cremoso.\nFinalize com a pasta de amendoim.'),
]
