// Edite à vontade: adicione, troque ou apague frases
export const TEMPO_DE_CADA_FRASE = 60 * 60 * 1000 // 1 hora, em milissegundos

export const FRASES = [
 // DISCIPLINA E CONSTÂNCIA
  { texto: 'A disciplina é a ponte entre metas e realizações.', autor: 'Jim Rohn' },
  { texto: 'Não é porque as coisas são difíceis que não ousamos; é porque não ousamos que elas são difíceis.', autor: 'Sêneca' },
  { texto: 'Grandes coisas são feitas por uma série de pequenas coisas reunidas.', autor: 'Vincent van Gogh' },
  { texto: 'Você não precisa estar motivado todos os dias. Precisa aprender a ser disciplinado.' },
  { texto: 'O segredo do sucesso é a constância do propósito.', autor: 'Benjamin Disraeli' },
  { texto: 'A excelência não é um ato, mas um hábito.', autor: 'Will Durant' },
  { texto: 'Quem tem um porquê enfrenta quase qualquer como.', autor: 'Friedrich Nietzsche' },
  { texto: 'Faça hoje o que o seu futuro agradecerá.' },
  { texto: 'Pequenos passos todos os dias levam a grandes distâncias.' },
  { texto: 'Não conte os dias. Faça os dias contarem.', autor: 'Muhammad Ali' },

  // PACIÊNCIA E TEMPO
  { texto: 'A paciência é amarga, mas seus frutos são doces.', autor: 'Jean-Jacques Rousseau' },
  { texto: 'Tudo tem o seu tempo determinado, e há tempo para todo propósito debaixo do céu.', autor: 'Eclesiastes 3:1' },
  { texto: 'A natureza não tem pressa, e ainda assim tudo se realiza.', autor: 'Lao-Tsé' },
  { texto: 'Não apresse aquilo que precisa de tempo para florescer.' },
  { texto: 'A pressa é inimiga da perfeição.', autor: 'Provérbio popular' },
  { texto: 'Tenha paciência. Todas as coisas são difíceis antes de se tornarem fáceis.', autor: 'Saadi' },
  { texto: 'O que é seu encontrará o caminho, mas você precisa continuar caminhando.' },

  // CORAGEM E SUPERAÇÃO
  { texto: 'A vida encolhe ou se expande na proporção da nossa coragem.', autor: 'Anaïs Nin' },
  { texto: 'Não tenha medo de caminhar devagar; tenha medo apenas de ficar parado.', autor: 'Provérbio chinês' },
  { texto: 'O que não me mata me fortalece.', autor: 'Friedrich Nietzsche' },
  { texto: 'A maior glória não está em nunca cair, mas em levantar-se sempre que caímos.', autor: 'Confúcio' },
  { texto: 'Coragem não é ausência de medo, mas a decisão de que algo é mais importante que o medo.', autor: 'Ambrose Redmoon' },
  { texto: 'Você é mais forte do que imagina e capaz de mais do que acredita.' },
  { texto: 'As dificuldades preparam pessoas comuns para destinos extraordinários.', autor: 'C.S. Lewis' },
  { texto: 'Mesmo a noite mais escura terminará, e o sol nascerá.', autor: 'Victor Hugo' },

  // PROPÓSITO E SABEDORIA
  { texto: 'A vida não examinada não vale a pena ser vivida.', autor: 'Sócrates' },
  { texto: 'Quem olha para fora sonha; quem olha para dentro desperta.', autor: 'Carl Jung' },
  { texto: 'Não são as coisas que nos perturbam, mas a interpretação que fazemos delas.', autor: 'Epicteto' },
  { texto: 'A felicidade da sua vida depende da qualidade dos seus pensamentos.', autor: 'Marco Aurélio' },
  { texto: 'Saber o que deve ser feito elimina o medo.', autor: 'Rosa Parks' },
  { texto: 'Seja tão ocupado melhorando a si mesmo que não tenha tempo para criticar os outros.' },
  { texto: 'Não compare o seu capítulo 1 com o capítulo 20 de outra pessoa.' },
  { texto: 'A verdadeira riqueza é precisar de pouco para ser feliz.' },

  // FÉ E ESPERANÇA
  { texto: 'Tudo posso naquele que me fortalece.', autor: 'Filipenses 4:13' },
  { texto: 'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.', autor: 'Salmos 37:5' },
  { texto: 'Porque para Deus nada é impossível.', autor: 'Lucas 1:37' },
  { texto: 'O Senhor é o meu pastor; nada me faltará.', autor: 'Salmos 23:1' },
  { texto: 'Não andeis ansiosos por coisa alguma; antes, em tudo, sejam os vossos pedidos conhecidos diante de Deus.', autor: 'Filipenses 4:6' },
  { texto: 'Os que esperam no Senhor renovarão as suas forças; subirão com asas como águias.', autor: 'Isaías 40:31' },
  { texto: 'Aquietai-vos e sabei que eu sou Deus.', autor: 'Salmos 46:10' },
  { texto: 'O choro pode durar uma noite, mas a alegria vem pela manhã.', autor: 'Salmos 30:5' },
  { texto: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.', autor: 'Provérbios 3:5' },
  { texto: 'Se Deus é por nós, quem será contra nós?', autor: 'Romanos 8:31' },

  // GRATIDÃO E FELICIDADE
  { texto: 'A gratidão transforma o que temos em suficiente.', autor: 'Provérbio popular' },
  { texto: 'A felicidade não é algo pronto. Ela vem das suas próprias ações.', autor: 'Dalai Lama' },
  { texto: 'Não estrague o que você tem desejando o que não tem.', autor: 'Epicuro' },
  { texto: 'Aproveite as pequenas coisas, porque um dia você pode olhar para trás e perceber que elas eram grandes.' },
  { texto: 'A gratidão é não dar por garantido aquilo que merece ser valorizado.' },
  { texto: 'A vida é feita de momentos. Este também merece ser vivido.' },

  // TRABALHO, SONHOS E CONQUISTAS
  { texto: 'O futuro depende do que fazemos no presente.', autor: 'Mahatma Gandhi' },
  { texto: 'A melhor maneira de prever o futuro é criá-lo.', autor: 'Peter Drucker' },
  { texto: 'Sonhos não funcionam a menos que você trabalhe por eles.' },
  { texto: 'Não espere por oportunidades extraordinárias. Agarre ocasiões comuns e faça delas grandes oportunidades.', autor: 'Orison Swett Marden' },
  { texto: 'O sucesso é a soma de pequenos esforços repetidos dia após dia.', autor: 'Robert Collier' },
  { texto: 'Trabalhe em silêncio. Deixe que seus resultados façam barulho.' },
  { texto: 'Não sacrifique o que você mais quer pelo que você quer agora.' },
  { texto: 'A direção é mais importante que a velocidade.' },

  // PARA LEMBRAR TODOS OS DIAS
  { texto: 'Paciência paga mais que ansiedade.' },
  { texto: 'Você não precisa resolver a vida inteira hoje. Só precisa fazer bem a sua parte.' },
  { texto: 'Não negocie com aquilo que você sabe que precisa fazer.' },
  { texto: 'A paz de espírito vale mais do que a necessidade de provar alguma coisa.' },
  { texto: 'Seja fiel aos seus objetivos, mesmo quando ninguém estiver olhando.' },
  { texto: 'Não deixe que um dia ruim faça você esquecer o quanto já caminhou.' },
  { texto: 'O preço da procrastinação é a vida que você poderia estar construindo.' },
  { texto: 'Faça o que é certo, mesmo quando o caminho mais fácil parecer tentador.' },
  { texto: 'A vida recompensa mais a consistência do que a intensidade passageira.' },
  { texto: 'Que hoje você tenha sabedoria para aceitar, coragem para mudar e serenidade para continuar.' }
]
