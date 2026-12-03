// Português (língua original). As histórias em português ficam em fonte/historias.mjs;
// aqui estão só os textos do site e da interface. As outras línguas seguem este mesmo formato
// (fonte/i18n/<código>.mjs) e trazem também `baralhos` e `historias` traduzidos.
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export default {
  codigo: 'pt', html: 'pt-BR', og: 'pt_BR', nome: 'Português', dir: 'ltr', pixel: true,
  seg: { enigma: 'enigma', baralho: 'baralho', comoJogar: 'como-jogar' },
  site: {
    nav: ['Baralhos', 'Como jogar', 'Enviar'], navLabel: 'Principal', idioma: 'Idioma',
    rodape: 'Pico Enigmas: histórias clássicas recontadas, adaptadas e originais, com arte própria, feito por <a href="https://javaijafoi.dev">Peter</a>. Código em <a href="https://github.com/javaijafoi/enigmas">GitHub</a>. Sem cadastro.',
    ogAlt: 'Pico Enigmas: cartas de enigmas de pensamento lateral em estilo pixel',
    tagline: 'Cartas de pensamento lateral. A frente conta, o verso explica.',
    composicao: o => `${plural(o.classica, 'clássica da internet recontada com palavras próprias', 'clássicas da internet recontadas com palavras próprias')}, ${plural(o.adaptada, 'adaptada de conto, livro ou filme', 'adaptadas de contos, livros ou filmes')} e ${plural(o.original, 'original', 'originais')}${o.comunidade ? ` (mais ${o.comunidade} da comunidade)` : ''}`,
    origemFrase: { classica: 'Clássica da internet, recontada com palavras próprias.', adaptada: 'Adaptada de um conto, livro ou filme; o crédito vem na explicação.', original: 'História original, criada para o jogo.', comunidade: 'Enviada por um visitante do jogo.' },
    origemNome: { classica: 'Clássica da internet', adaptada: 'Adaptada de um conto', original: 'Original', comunidade: 'Da comunidade' },
    nEnigmas: n => `${n} enigmas`,
    difs: ['Fácil', 'Médio', 'Difícil'],
    home: {
      titulo: 'Pico Enigmas: enigmas de pensamento lateral para jogar',
      desc: n => `Jogo de cartas de enigmas (a sopa de albatroz e outros): ${n} histórias em quatro baralhos, perguntas de sim ou não. Grátis, sem cadastro.`,
      h1: 'Pico Enigmas: enigmas de pensamento lateral para jogar com amigos',
      lede: (n, c) => `Cada carta tem na frente uma situação estranha e no verso a explicação. Quem conduz o jogo responde só sim ou não, e a mesa tenta descobrir o que aconteceu. São ${n} histórias em quatro baralhos: ${c}.`,
      p: comoJogar => `Escolha um baralho, sorteie uma carta e mostre a frente em tela cheia para os amigos, guardando o verso só para você. Notas, comentários e envio de histórias novas estão no próprio jogo. <a href="${comoJogar}">Veja como jogar</a>.`,
      noscript: 'O jogo precisa de JavaScript para sortear cartas. Cada enigma também tem uma página própria, sem a explicação, nos baralhos acima.',
      so: 'Qualquer navegador moderno',
      appDesc: (n, c) => `Jogo de cartas de enigmas de pensamento lateral, com ${n} histórias em quatro baralhos (${c}). A frente conta a situação, o verso guarda a explicação.`,
      features: ['Quatro baralhos: Breu (pesado), Mistério (adulto leve), Fantástico (ficção, fantasia e sobrenatural) e Brinca (infantil)', 'Sorteio de cartas ou escolha da carta', 'Frente da carta em tela cheia para mostrar aos amigos, com o verso guardado', 'Notas e comentários em cada história', 'Formulário para enviar histórias novas', 'Sem cadastro, no navegador'],
    },
    faq: [
      ['O que é um enigma de pensamento lateral?', 'É uma história curta e estranha que parece não fazer sentido. Para descobrir o que aconteceu, a mesa faz perguntas e quem conduz só pode responder sim, não ou não importa.'],
      ['Como funciona o Pico Enigmas?', 'Você escolhe um baralho, sorteia ou escolhe uma carta, lê ou mostra a frente (situação) e guarda o verso (explicação) só para quem conduz o jogo. Dá para mostrar a frente em tela cheia para os amigos.'],
      ['Precisa de cadastro ou instalar algo?', 'Não. Roda no navegador, no celular ou no computador. Notas e comentários são anônimos.'],
      ['É o mesmo que o jogo da sopa de albatroz?', 'É o mesmo tipo de jogo: enigma de pensamento lateral, também chamado em inglês de lateral thinking puzzle ou situation puzzle. Aqui as histórias são recontadas ou criadas com palavras próprias, sem copiar nenhum jogo comercial.'],
      ['As histórias são originais?', c => `Parte sim. Hoje são ${c}. Cada carta mostra um selo com a origem, e dá para filtrar por ela.`],
      ['O verso aparece nas páginas de cada enigma?', 'Não. As páginas de cada carta mostram só a situação (a frente). A explicação fica guardada dentro do jogo, para ninguém levar spoiler pelo buscador.'],
      ['Posso mandar minha própria história?', 'Pode. Há um formulário para enviar histórias originais, que podem entrar nos baralhos com crédito.'],
      ['Em quais línguas dá para jogar?', 'Em dez: português, inglês, espanhol, francês, alemão, russo, árabe, hindi, chinês e japonês. O site escolhe a língua do seu aparelho, e dá para trocar no menu do topo.'],
    ],
    exemplo: `<h2>Exemplo de partida</h2>
<p class="mini">Carta: "Dois homens atravessam uma praça sob chuva forte, sem guarda-chuva, chapéu ou capuz, e nenhum fio de cabelo deles se molha."</p>
<ul class="dialogo">
<li><b>Mesa:</b> Eles estavam protegidos de outro jeito? <span>Mestre: <b>Não.</b></span></li>
<li><b>Mesa:</b> Tem a ver com o corpo deles? <span>Mestre: <b>Sim.</b></span></li>
<li><b>Mesa:</b> É algo que eles têm na cabeça? <span>Mestre: <b>Não importa, mas esquentou!</b></span></li>
<li><b>Mesa:</b> Eles são carecas? <span>Mestre: <b>Sim! Era isso.</b></span></li></ul>
<h2>Que tipo de pergunta fazer</h2>
<p><b>Boas perguntas</b> se respondem com sim ou não e abrem caminho: "A pessoa morreu?", "Foi de propósito?", "Alguém mais estava lá?", "Aconteceu de dia?", "Tem a ver com o lugar onde estavam?", "O objeto é importante?", "A pessoa sabia o que ia acontecer?".</p>
<p><b>Perguntas que não valem</b> são as abertas: "O que aconteceu?", "Por quê?", "Onde estavam?". Troque por uma de sim ou não.</p>
<p><b>Truque:</b> comece largo (quem, onde, quando, de propósito ou acidente) e vá afunilando. Se a mesa travar, o mestre pode dar uma dica.</p>`,
    como: {
      titulo: 'Como jogar enigmas de pensamento lateral · Pico Enigmas',
      desc: 'Regras simples para jogar enigmas de pensamento lateral: quem conduz lê a situação, a mesa pergunta e só se responde sim, não ou não importa.',
      nome: 'Como jogar enigmas de pensamento lateral',
      passos: [['Escolha o mestre', 'Uma pessoa conduz o jogo e é a única que lê o verso da carta.'], ['Mostre a frente', 'Leia a situação em voz alta ou mostre a frente em tela cheia.'], ['Perguntem', 'A mesa faz perguntas que se respondem com sim, não ou não importa.'], ['Descubram', 'Quando alguém explicar o que aconteceu, o mestre lê o verso.']],
      intro: `<h1>Como jogar enigmas de pensamento lateral</h1>
<p class="lede">Um enigma de pensamento lateral é uma história curta que parece não fazer sentido. A graça é descobrir, só com perguntas, o que realmente aconteceu.</p>
<h2>Passo a passo</h2>
<ol><li><p><b>Escolha o mestre.</b> Uma pessoa conduz o jogo e é a única que vê o verso (a explicação).</p></li>
<li><p><b>Mostre a frente.</b> O mestre lê a situação em voz alta ou usa o botão de tela cheia, que mostra só a frente da carta aos outros.</p></li>
<li><p><b>Perguntem.</b> A mesa faz perguntas que se respondem com <b>sim</b>, <b>não</b> ou <b>não importa</b>. Perguntas abertas como "o que aconteceu?" não valem.</p></li>
<li><p><b>Descubram.</b> Quando alguém contar a explicação certa (ou a mesa desistir), o mestre lê o verso. Há dicas para ajudar se a mesa travar.</p></li></ol>`,
      fim: `<h2>O que faz um bom enigma</h2>
<p>A frente deve causar <b>estranhamento forte</b>: uma situação que parece impossível. A resposta precisa ficar <b>bem longe do primeiro palpite</b>, e deve ser <b>uma só</b>: quem pergunta chega a uma única explicação, sem várias leituras igualmente boas. É isso que separamos ao escolher as histórias, e o que pedimos em quem manda a sua.</p>
<h2>Dicas para o mestre</h2>
<p>Responda só o que foi perguntado. Se a mesa estiver longe, diga "não importa" ou use uma dica. Se estiver perto, diga "esquentou". Em partidas longas, deixe cada pessoa fazer uma pergunta por vez.</p>
<h2>Baralhos</h2>`,
      abrir: 'Abrir o jogo',
    },
    baralho: {
      raiz: 'Baralhos',
      nome: b => `Baralho ${b.nome}`,
      titulo: (b, n) => `Baralho ${b.nome} (${b.publico}): ${n} enigmas · Pico Enigmas`,
      desc: (b, n) => `${b.descricao} ${n} enigmas de pensamento lateral para jogar com amigos.`,
      h1: b => `Baralho ${b.nome}: ${b.publico}`,
      jogar: 'Jogar este baralho',
      os: n => `Os ${n} enigmas`,
      so: 'Aqui só aparecem as situações. As explicações ficam no jogo.',
    },
    guiaCurto: comoJogar => `<p>Uma pessoa, o <b>mestre</b>, guarda a explicação. Você descobre o que aconteceu fazendo perguntas que ele responde só com <b>sim</b>, <b>não</b> ou <b>não importa</b>.</p>
<h3>Perguntas que ajudam</h3>
<ul><li>A pessoa morreu?</li><li>Foi de propósito?</li><li>Alguém mais estava lá?</li><li>Aconteceu de dia?</li><li>Tem a ver com o lugar?</li><li>Um objeto é importante?</li></ul>
<h3>Perguntas que não valem</h3>
<ul><li>O que aconteceu?</li><li>Por quê?</li><li>Onde estavam?</li></ul>
<p>Troque por uma de sim ou não.</p>
<h3>Dicas</h3>
<p>Comece largo (quem, onde, quando, acidente ou de propósito) e vá afunilando. Se travar, peça uma dica ao mestre.</p>
<h3>Exemplo</h3>
<p class="mini">"Dois homens atravessam a chuva sem proteção e não se molham."</p>
<p><b>Eles estavam protegidos de outro jeito?</b> Não.<br><b>Tem a ver com o corpo deles?</b> Sim.<br><b>São carecas?</b> Sim, era isso!</p>
<p><a href="${comoJogar}">Ver todas as regras</a></p>`,
    enigma: {
      titulo: t => `${t}: enigma de pensamento lateral · Pico Enigmas`,
      desc: f => `${f} Descubra o que aconteceu fazendo perguntas de sim ou não.`,
      chamaram: 'Te chamaram para jogar',
      comoJogarCaps: 'COMO JOGAR', comoJogar: 'Como jogar', voltar: 'Voltar à carta', jogarTambem: 'Jogar também',
      no: 'Nº',
      link: (n, curto) => `Nº ${n}, link curto ${curto}.`,
      mais: 'Mais deste baralho:',
      todos: 'Ver todos os baralhos',
    },
    llms: {
      resumo: (n, c) => `Jogo de cartas de enigmas de pensamento lateral, no navegador: a frente da carta conta uma situação estranha, o verso guarda a explicação, e quem conduz responde só sim ou não. ${n} histórias em quatro baralhos (${c}), com notas, comentários e envio de histórias. Feito por Peter (@javaijafoi), São Paulo, Brasil.`,
      sobre: 'Sem cadastro. Notas e comentários são anônimos. Cada carta tem um selo de origem (clássica da internet recontada com palavras próprias, adaptada de conto, original ou da comunidade). Nomes, textos e arte não vêm de nenhum jogo comercial. As páginas de cada enigma mostram só a frente; o verso fica dentro do jogo.',
      comoUsar: 'Como usar',
      usoJogo: 'escolha um baralho, sorteie uma carta, mostre a frente em tela cheia e guarde o verso.',
      usoRegras: 'regras em quatro passos.',
      baralhos: 'Baralhos',
      enigmas: 'Enigmas (só a situação, sem a explicação)',
      item: (n, curto) => `nº ${n}, link curto ${curto}`,
      links: 'Links',
      completo: 'Texto completo das frentes', completoDesc: 'todas as situações, por baralho, sem as explicações.',
      codigo: 'Código', codigoDesc: 'HTML e JavaScript puro, sem build.',
      portfolio: 'Portfólio do autor', portfolioDesc: 'outros projetos.',
      linguas: 'Outras línguas',
      fullTitulo: 'Pico Enigmas: todas as situações',
      fullResumo: (n, url) => `${n} enigmas de pensamento lateral (${url}). Aqui só aparece a frente de cada carta; as explicações ficam no jogo. Quem conduz responde só sim, não ou não importa.`,
      fullBaralho: b => `Baralho ${b.nome} (${b.publico})`,
    },
  },
  ui: {
    titulo: t => t + ' · Pico Enigmas',
    homeTitulo: 'Baralhos de enigmas',
    lede: 'Uma situação estranha. Façam perguntas de sim ou não até descobrir o que aconteceu.',
    jogarAgora: '▶ Jogar agora', ouEscolha: 'ou escolha um baralho',
    nEnigmas: n => `${n} enigmas`, nJogados: n => `${n} jogados`,
    comoJogar: 'Como jogar', enviarHistoria: 'Enviar história', tenhoNumero: 'Tenho um número',
    numeroCarta: 'Número da carta', abrir: 'Abrir', naoAchei: 'Não achei essa carta.',
    acabaram: 'Acabaram as cartas deste filtro. Embaralhe de novo.',
    misto: { nome: 'Misto', publico: 'Todos os públicos', descricao: 'Os quatro baralhos juntos.' },
    baralho: n => 'Baralho ' + n, baralhos: '‹ Baralhos',
    sortear: n => `🎲 Sortear carta (${n} restantes)`,
    filtros: 'Filtros', dificuldade: 'Dificuldade', origem: 'Origem', genero: 'Gênero',
    difs: ['Todas', 'Fácil', 'Médio', 'Difícil'], embaralhar: 'Embaralhar',
    origens: ['Todas as origens', 'Clássicas', 'Adaptadas', 'Originais', 'Comunidade'],
    generos: ['Todos os gêneros', 'Ficção', 'Fantasia', 'Sobrenatural'],
    ouCarta: 'Ou escolha uma carta', jogada: 'jogada',
    seloOrigem: { adaptada: ['Adaptada de um conto, livro ou filme', 'Adaptada'], classica: ['Clássica da internet', 'Clássica'], original: ['Original, criada para o jogo', 'Original'], comunidade: ['Enviada pela comunidade', 'Comunidade'] },
    seloGenero: { ficcao: ['Ficção científica', 'Ficção'], fantasia: ['Fantasia e magia', 'Fantasia'], sobrenatural: ['Sobrenatural e gótico', 'Sobrenatural'] },
    difTitulo: d => `Dificuldade: ${d}`,
    voltarBaralho: n => `Voltar ao baralho ${n}`, no: 'Nº', telaCheia: 'Mostrar a frente em tela cheia',
    frenteLabel: 'Frente da carta', versoLabel: 'Verso da carta',
    convidar: 'Convidar', verVerso: 'Ver verso', outra: 'Outra', frente: 'Frente', comentar: 'Comentar',
    verVersoQ: 'Ver o verso?', verVersoP: 'A explicação conta a resposta. Só quem conduz o jogo deve ver.',
    cancelar: 'Cancelar', simRevelar: 'Sim, revelar', erroVerso: 'Não consegui carregar a explicação. Verifique a conexão.',
    explicacao: 'A EXPLICACAO', notaQ: 'Que nota você dá?', deCinco: n => `${n} de 5`,
    dica: (i, n) => `💡 Dica para a mesa (${i}/${n})`,
    comentarios: t => 'Comentários: ' + t, voltarCarta: '‹ Voltar à carta',
    notaVotos: (m, q) => `Nota ${m} (${q} ${q === 1 ? 'voto' : 'votos'}). `, semSpoiler: 'Sem spoiler da explicação, por favor.',
    telaLabel: 'Carta em tela cheia', sair: '✕ Sair', sairLabel: 'Sair da tela cheia',
    convite: (t, f, url) => `Consegue descobrir o que aconteceu? "${t}": ${f}\n\nFaça perguntas de sim ou não. Abra a carta e veja como jogar: ${url}`,
    convidarLabel: 'Convidar para jogar', chame: 'Chame alguém para jogar',
    conviteP: 'A pessoa recebe só a frente da carta e um guia rápido de como jogar. A resposta fica com você.',
    whatsapp: 'Enviar pelo WhatsApp', copiar: 'Copiar link', agoraNao: 'Agora não', copiado: 'Link copiado ✓', copie: 'Copie o link:',
    anonimo: 'Anônimo', ninguem: 'Ninguém comentou ainda. Gostou? Achou fraca? Conta aqui (sem spoiler da explicação, por favor).',
    seuNome: 'Seu nome (opcional)', seuComentario: 'Seu comentário', btnComentar: 'Comentar',
    limiteComent: 'Muitos comentários hoje. Volte amanhã.', falhaComent: 'Não consegui enviar agora.',
    enviarTitulo: 'Envie sua história',
    enviarLede: 'Criou um enigma de pensamento lateral? Mande para a gente. As melhores entram nos baralhos, com o seu nome como autor se você quiser.',
    boaHistoria: '<b>O que faz uma boa história:</b><ul><li><b>Estranhamento forte.</b> A frente conta algo que parece impossível ou sem sentido (um homem morto no deserto com um palito na mão; alguém toma uma sopa e se joga no mar).</li><li><b>Distância grande entre a frente e a resposta.</b> Se o primeiro palpite óbvio já acerta, a história é fraca.</li><li><b>Uma única resolução.</b> Quem fizer perguntas de sim ou não deve chegar a uma só explicação. Se der para imaginar várias respostas igualmente boas, reescreva.</li></ul>',
    original: 'A história tem de ser <b>original</b> (sua, não copiada de outro jogo, livro ou site). A frente conta a situação estranha; o verso explica o que aconteceu. Ao enviar, você autoriza o uso no Pico Enigmas.',
    qualBaralho: 'Para qual baralho?', tituloCampo: 'Título (3 a 80 letras)', frenteCampo: 'Frente: a situação (até 600 letras)',
    versoCampo: 'Verso: a explicação completa (até 1500 letras)', autorCampo: 'Seu nome para o crédito (opcional)',
    contatoCampo: 'Contato, caso a gente queira falar com você (opcional)', btnEnviar: 'Enviar história',
    enviando: 'Enviando...', recebemos: 'Recebemos! Obrigado. Vamos ler com carinho.',
    limiteEnvio: 'Você já enviou 3 histórias hoje. Volte amanhã!', falhaEnvio: 'Não consegui enviar agora. Tente de novo.',
  },
};
