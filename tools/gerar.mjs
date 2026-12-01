// Gera cartas.js, versos.json e todas as páginas estáticas (SEO) a partir de fonte/historias.mjs.
// Uso: node tools/gerar.mjs
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { BARALHOS, HISTORIAS } from '../fonte/historias.mjs';
import { svgIcone } from '../icones.js';

const SITE = 'https://enigmas.javaijafoi.dev';
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const w = (p, c) => { mkdirSync(p.split('/').slice(0, -1).join('/') || '.', { recursive: true }); writeFileSync(p, c); };
const deck = id => BARALHOS.find(b => b.id === id);
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const corte = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';

// ---------- números de 4 dígitos (fixos: nunca mudam depois de atribuídos) ----------
const NUMS = existsSync('fonte/numeros.json') ? JSON.parse(readFileSync('fonte/numeros.json', 'utf8')) : {};
const usados = new Set(Object.values(NUMS));
for (const h of HISTORIAS) {
  if (NUMS[h.id]) continue;
  let n = usados.size === 0 ? 3333 : 1000 + Math.floor(Math.random() * 9000);
  while (usados.has(n)) n = 1000 + Math.floor(Math.random() * 9000);
  usados.add(n); NUMS[h.id] = n;
}
w('fonte/numeros.json', JSON.stringify(NUMS, null, 1) + '\n');
const num = id => NUMS[id];
const nOrig = o => HISTORIAS.filter(h => (h.origem || 'original') === o).length;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const COMPOSICAO = `${plural(nOrig('classica'), 'clássica da internet recontada com palavras próprias', 'clássicas da internet recontadas com palavras próprias')}, ${plural(nOrig('adaptada'), 'adaptada de conto, livro ou filme', 'adaptadas de contos, livros ou filmes')} e ${plural(nOrig('original'), 'original', 'originais')}${nOrig('comunidade') ? ` (mais ${nOrig('comunidade')} da comunidade)` : ''}`;
const ORIGEM_FRASE = { classica: 'Clássica da internet, recontada com palavras próprias.', adaptada: 'Adaptada de um conto, livro ou filme; o crédito vem na explicação.', original: 'História original, criada para o jogo.', comunidade: 'Enviada por um visitante do jogo.' };

// ---------- dados ----------
const cartas = HISTORIAS.map(({ id, baralho, genero, dif, icone, titulo, frente, origem = 'original', autor }) => ({ id, n: num(id), baralho, ...(genero ? { genero } : {}), dif, icone, titulo, frente, origem, ...(autor ? { autor } : {}) }));
const ORIGEM_NOME = { classica: 'Clássica da internet', adaptada: 'Adaptada de um conto', original: 'Original', comunidade: 'Da comunidade' };
w('cartas.js', `// GERADO por tools/gerar.mjs. Não editar à mão (edite fonte/historias.mjs).\nexport const BARALHOS = ${JSON.stringify(BARALHOS)};\nexport const CARTAS = ${JSON.stringify(cartas)};\n`);
w('versos.json', JSON.stringify(Object.fromEntries(HISTORIAS.map(h => [h.id, { verso: h.verso, dicas: h.dicas }]))));

// ---------- casca HTML ----------
function pagina({ caminho, titulo, desc, h1corpo, corpo, jsonld, app = false, og = true, tela = '' }) {
  if (desc.length > 158) throw new Error('meta description > 158: ' + caminho + ' (' + desc.length + ')');
  const url = SITE + caminho;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0e1230">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="author" content="Peter (@javaijafoi)">
<meta property="og:type" content="website"><meta property="og:site_name" content="Pico Enigmas"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Pico Enigmas: cartas de enigmas de pensamento lateral em estilo pixel">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(titulo)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}/og.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/ps2p.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<link rel="stylesheet" href="/style.css">
</head>
<body${tela ? ` data-tela="${tela}"` : ''}>
<header class="topo"><a class="logo" href="/">${svgIcone('olho', 3, 'currentColor')}<span>ENIGMAS</span></a>
<nav class="nav" aria-label="Principal"><a href="/">Baralhos</a><a href="/como-jogar/">Como jogar</a><a href="/#/enviar">Enviar</a></nav></header>
<main>${app ? `<div id="app">${corpo}</div>` : corpo}</main>
<footer class="rodape"><p>Pico Enigmas: histórias clássicas recontadas, adaptadas e originais, com arte própria, feito por <a href="https://javaijafoi.dev">Peter</a>. Código em <a href="https://github.com/javaijafoi/enigmas">GitHub</a>. Sem cadastro.</p></footer>
${app ? '<script type="module" src="/app.js"></script>\n' : ''}<script src="/feedback.js" data-app="enigmas" data-pos="left" defer></script>
</body>
</html>
`;
}
const autor = { '@type': 'Person', name: 'Peter', url: 'https://javaijafoi.dev', sameAs: ['https://github.com/javaijafoi'] };
const migalhas = itens => ({ '@type': 'BreadcrumbList', itemListElement: itens.map(([name, caminho], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + caminho })) });
const deckCards = BARALHOS.map(b => {
  const n = HISTORIAS.filter(h => h.baralho === b.id).length;
  return `<a class="deck" style="--d:${b.cor};--df:${b.fundo}" href="/baralho/${b.id}/">${svgIcone(b.icone, 6)}<h3>${semAcento(b.nome)}</h3><p class="pub">${esc(b.publico)}</p><p>${esc(b.descricao)}</p><span class="num">${n} enigmas</span></a>`;
}).join('\n');

// ---------- home ----------
const faq = [
  ['O que é um enigma de pensamento lateral?', 'É uma história curta e estranha que parece não fazer sentido. Para descobrir o que aconteceu, a mesa faz perguntas e quem conduz só pode responder sim, não ou não importa.'],
  ['Como funciona o Pico Enigmas?', 'Você escolhe um baralho, sorteia ou escolhe uma carta, lê ou mostra a frente (situação) e guarda o verso (explicação) só para quem conduz o jogo. Dá para mostrar a frente em tela cheia para os amigos.'],
  ['Precisa de cadastro ou instalar algo?', 'Não. Roda no navegador, no celular ou no computador. Notas e comentários são anônimos.'],
  ['É o mesmo que o jogo da sopa de albatroz?', 'É o mesmo tipo de jogo: enigma de pensamento lateral, também chamado em inglês de lateral thinking puzzle ou situation puzzle. Aqui as histórias são recontadas ou criadas com palavras próprias, sem copiar nenhum jogo comercial.'],
  ['As histórias são originais?', () => `Parte sim. Hoje são ${COMPOSICAO}. Cada carta mostra um selo com a origem, e dá para filtrar por ela.`],
  ['O verso aparece nas páginas de cada enigma?', 'Não. As páginas de cada carta mostram só a situação (a frente). A explicação fica guardada dentro do jogo, para ninguém levar spoiler pelo buscador.'],
  ['Posso mandar minha própria história?', 'Pode. Há um formulário para enviar histórias originais, que podem entrar nos baralhos com crédito.'],
];
w('index.html', pagina({
  caminho: '/', titulo: 'Pico Enigmas: enigmas de pensamento lateral para jogar',
  desc: `Jogo de cartas de enigmas (a sopa de albatroz e outros): ${HISTORIAS.length} histórias em quatro baralhos, perguntas de sim ou não. Grátis, sem cadastro.`,
  app: true,
  jsonld: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', '@id': SITE + '/#app', name: 'Pico Enigmas', url: SITE + '/', applicationCategory: 'GameApplication', operatingSystem: 'Qualquer navegador moderno', inLanguage: 'pt-BR', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' }, author: autor, codeRepository: 'https://github.com/javaijafoi/enigmas', image: SITE + '/og.png',
      description: `Jogo de cartas de enigmas de pensamento lateral, com ${HISTORIAS.length} histórias em quatro baralhos (${COMPOSICAO}). A frente conta a situação, o verso guarda a explicação.`,
      featureList: ['Quatro baralhos: Breu (pesado), Mistério (adulto leve), Fantástico (ficção, fantasia e sobrenatural) e Brinca (infantil)', 'Sorteio de cartas ou escolha da carta', 'Frente da carta em tela cheia para mostrar aos amigos, com o verso guardado', 'Notas e comentários em cada história', 'Formulário para enviar histórias novas', 'Sem cadastro, no navegador'] },
    { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Pico Enigmas', inLanguage: 'pt-BR' },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: typeof a === 'function' ? a() : a } })) },
  ] },
  corpo: `<h1>Pico Enigmas: enigmas de pensamento lateral para jogar com amigos</h1>
<p class="lede">Cada carta tem na frente uma situação estranha e no verso a explicação. Quem conduz o jogo responde só sim ou não, e a mesa tenta descobrir o que aconteceu. São ${HISTORIAS.length} histórias em quatro baralhos: ${COMPOSICAO}.</p>
<div class="decks">
${deckCards}
</div>
<p>Escolha um baralho, sorteie uma carta e mostre a frente em tela cheia para os amigos, guardando o verso só para você. Notas, comentários e envio de histórias novas estão no próprio jogo. <a href="/como-jogar/">Veja como jogar</a>.</p>
<noscript><p class="aviso">O jogo precisa de JavaScript para sortear cartas. Cada enigma também tem uma página própria, sem a explicação, nos baralhos acima.</p></noscript>`,
}));

// ---------- exemplos de perguntas (usado em Como jogar e nos convites) ----------
const exemplosPerguntas = `<h2>Exemplo de partida</h2>
<p class="mini">Carta: "Dois homens atravessam uma praça sob chuva forte, sem guarda-chuva, chapéu ou capuz, e nenhum fio de cabelo deles se molha."</p>
<ul class="dialogo">
<li><b>Mesa:</b> Eles estavam protegidos de outro jeito? <span>Mestre: <b>Não.</b></span></li>
<li><b>Mesa:</b> Tem a ver com o corpo deles? <span>Mestre: <b>Sim.</b></span></li>
<li><b>Mesa:</b> É algo que eles têm na cabeça? <span>Mestre: <b>Não importa, mas esquentou!</b></span></li>
<li><b>Mesa:</b> Eles são carecas? <span>Mestre: <b>Sim! Era isso.</b></span></li></ul>
<h2>Que tipo de pergunta fazer</h2>
<p><b>Boas perguntas</b> se respondem com sim ou não e abrem caminho: "A pessoa morreu?", "Foi de propósito?", "Alguém mais estava lá?", "Aconteceu de dia?", "Tem a ver com o lugar onde estavam?", "O objeto é importante?", "A pessoa sabia o que ia acontecer?".</p>
<p><b>Perguntas que não valem</b> são as abertas: "O que aconteceu?", "Por quê?", "Onde estavam?". Troque por uma de sim ou não.</p>
<p><b>Truque:</b> comece largo (quem, onde, quando, de propósito ou acidente) e vá afunilando. Se a mesa travar, o mestre pode dar uma dica.</p>`;

// ---------- como jogar ----------
w('como-jogar/index.html', pagina({
  caminho: '/como-jogar/', titulo: 'Como jogar enigmas de pensamento lateral · Pico Enigmas',
  desc: 'Regras simples para jogar enigmas de pensamento lateral: quem conduz lê a situação, a mesa pergunta e só se responde sim, não ou não importa.',
  jsonld: { '@context': 'https://schema.org', '@type': 'HowTo', name: 'Como jogar enigmas de pensamento lateral', inLanguage: 'pt-BR', step: [
    { '@type': 'HowToStep', name: 'Escolha o mestre', text: 'Uma pessoa conduz o jogo e é a única que lê o verso da carta.' },
    { '@type': 'HowToStep', name: 'Mostre a frente', text: 'Leia a situação em voz alta ou mostre a frente em tela cheia.' },
    { '@type': 'HowToStep', name: 'Perguntem', text: 'A mesa faz perguntas que se respondem com sim, não ou não importa.' },
    { '@type': 'HowToStep', name: 'Descubram', text: 'Quando alguém explicar o que aconteceu, o mestre lê o verso.' }] },
  corpo: `<h1>Como jogar enigmas de pensamento lateral</h1>
<p class="lede">Um enigma de pensamento lateral é uma história curta que parece não fazer sentido. A graça é descobrir, só com perguntas, o que realmente aconteceu.</p>
<h2>Passo a passo</h2>
<ol><li><p><b>Escolha o mestre.</b> Uma pessoa conduz o jogo e é a única que vê o verso (a explicação).</p></li>
<li><p><b>Mostre a frente.</b> O mestre lê a situação em voz alta ou usa o botão de tela cheia, que mostra só a frente da carta aos outros.</p></li>
<li><p><b>Perguntem.</b> A mesa faz perguntas que se respondem com <b>sim</b>, <b>não</b> ou <b>não importa</b>. Perguntas abertas como "o que aconteceu?" não valem.</p></li>
<li><p><b>Descubram.</b> Quando alguém contar a explicação certa (ou a mesa desistir), o mestre lê o verso. Há dicas para ajudar se a mesa travar.</p></li></ol>
${exemplosPerguntas}
<h2>O que faz um bom enigma</h2>
<p>A frente deve causar <b>estranhamento forte</b>: uma situação que parece impossível. A resposta precisa ficar <b>bem longe do primeiro palpite</b>, e deve ser <b>uma só</b>: quem pergunta chega a uma única explicação, sem várias leituras igualmente boas. É isso que separamos ao escolher as histórias, e o que pedimos em quem manda a sua.</p>
<h2>Dicas para o mestre</h2>
<p>Responda só o que foi perguntado. Se a mesa estiver longe, diga "não importa" ou use uma dica. Se estiver perto, diga "esquentou". Em partidas longas, deixe cada pessoa fazer uma pergunta por vez.</p>
<h2>Baralhos</h2>
<div class="decks">${deckCards}</div>
<p><a class="btn" href="/">Abrir o jogo</a></p>`,
}));

// ---------- baralhos ----------
for (const b of BARALHOS) {
  const hs = HISTORIAS.filter(h => h.baralho === b.id);
  const base = `/baralho/${b.id}/`;
  w(`baralho/${b.id}/index.html`, pagina({
    caminho: base, titulo: `Baralho ${b.nome} (${b.publico}): ${hs.length} enigmas · Pico Enigmas`,
    desc: corte(`${b.descricao} ${hs.length} enigmas de pensamento lateral para jogar com amigos.`, 158),
    jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `Baralho ${b.nome}`, url: SITE + base, inLanguage: 'pt-BR', isPartOf: { '@id': SITE + '/#site' }, breadcrumb: migalhas([['Baralhos', '/'], [b.nome, base]]), mainEntity: { '@type': 'ItemList', numberOfItems: hs.length, itemListElement: hs.map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: h.titulo, url: `${SITE}/enigma/${h.id}/` })) } },
    corpo: `<div style="--d:${b.cor};--df:${b.fundo}"><p class="migalha"><a href="/">Baralhos</a> › ${esc(b.nome)}</p>
<h1>Baralho ${esc(b.nome)}: ${esc(b.publico)}</h1><p class="lede">${esc(b.descricao)}</p>
<div class="acoes"><a class="btn" href="/#/b/${b.id}">Jogar este baralho</a></div>
<h2>Os ${hs.length} enigmas</h2><p class="mini">Aqui só aparecem as situações. As explicações ficam no jogo.</p>
<ul class="lista">${hs.map(h => `<li>${svgIcone(h.icone, 3)}<a href="/enigma/${h.id}/">${esc(h.titulo)}</a></li>`).join('')}</ul></div>`,
  }));
}

const guiaCurto = `<p>Uma pessoa, o <b>mestre</b>, guarda a explicação. Você descobre o que aconteceu fazendo perguntas que ele responde só com <b>sim</b>, <b>não</b> ou <b>não importa</b>.</p>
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
<p><a href="/como-jogar/">Ver todas as regras</a></p>`;

// ---------- enigmas (só a frente: sem spoiler) ----------
const vizinhas = h => {
  const hs = HISTORIAS.filter(x => x.baralho === h.baralho), i = hs.findIndex(x => x.id === h.id);
  const outras = [1, 2, 3].map(k => hs[(i + k) % hs.length]).filter((x, j, a) => x.id !== h.id && a.indexOf(x) === j);
  return outras.length ? `<p class="mini rec-mais">Mais deste baralho: ${outras.map(x => `<a href="/enigma/${x.id}/">${esc(x.titulo)}</a>`).join(' · ')}</p>\n` : '';
};
for (const h of HISTORIAS) {
  const b = deck(h.baralho), base = `/enigma/${h.id}/`;
  w(`enigma/${h.id}/index.html`, pagina({
    caminho: base, titulo: `${h.titulo}: enigma de pensamento lateral · Pico Enigmas`,
    desc: corte(`${h.frente} Descubra o que aconteceu fazendo perguntas de sim ou não.`, 158),
    jsonld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CreativeWork', name: h.titulo, text: h.frente, url: SITE + base, identifier: String(num(h.id)), inLanguage: 'pt-BR', genre: b.publico, isAccessibleForFree: true, ...((h.origem || 'original') === 'original' ? { author: autor } : {}), publisher: autor, isPartOf: { '@type': 'CollectionPage', name: `Baralho ${b.nome}`, url: `${SITE}/baralho/${b.id}/` } }, migalhas([['Baralhos', '/'], [b.nome, `/baralho/${b.id}/`], [h.titulo, base]])] },
    tela: 'convite',
    corpo: `<div class="rec" style="--d:${b.cor};--df:${b.fundo}">
<p class="rec-de">Te chamaram para jogar</p>
<div class="rec-card">
<article class="carta" id="rec-frente">${svgIcone(h.icone, 6)}<h1 class="tit" style="font-size:16px">${esc(semAcento(h.titulo))}</h1><p class="txt">${esc(h.frente)}</p><div class="rod"><span>${esc(b.nome)} · Nº ${num(h.id)}</span><span>${['Fácil', 'Médio', 'Difícil'][h.dif - 1]}</span></div></article>
<article class="carta verso" id="rec-guia" hidden aria-label="Como jogar"><h2 class="tit" style="margin:0 0 12px">COMO JOGAR</h2>${guiaCurto}</article>
</div>
<div class="barra rec-barra"><button class="btn sec" id="rec-alterna" type="button" aria-expanded="false"><span>❓</span><small>Como jogar</small></button><a class="btn" href="/#/b/${b.id}">▶<small>Jogar também</small></a></div>
<p class="mini rec-mais">${ORIGEM_FRASE[h.origem || 'original']} Nº ${num(h.id)}, link curto enigmas.javaijafoi.dev/${num(h.id)}.</p>
${vizinhas(h)}<p class="mini rec-mais"><a href="/baralho/${b.id}/">Baralho ${esc(b.nome)}</a> · <a href="/como-jogar/">Como jogar</a> · <a href="/">Ver todos os baralhos</a></p></div>
<script>(function(){var f=document.getElementById('rec-frente'),g=document.getElementById('rec-guia'),b=document.getElementById('rec-alterna');if(!b)return;b.onclick=function(){var v=!g.hidden;g.hidden=v;f.hidden=!v;b.setAttribute('aria-expanded',String(!v));b.querySelector('small').textContent=v?'Como jogar':'Voltar à carta';b.querySelector('span').textContent=v?'❓':'⬅';window.scrollTo(0,0)}})()</script>`,
  }));
}

// ---------- sitemap, llms, robots ----------
const urls = ['/', '/como-jogar/', ...BARALHOS.map(b => `/baralho/${b.id}/`), ...HISTORIAS.map(h => `/enigma/${h.id}/`)];
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
w('robots.txt', `User-agent: *\nAllow: /\n\n${['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'].map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nSitemap: ${SITE}/sitemap.xml\n`);
w('llms.txt', `# Pico Enigmas

> Jogo de cartas de enigmas de pensamento lateral, no navegador: a frente da carta conta uma situação estranha, o verso guarda a explicação, e quem conduz responde só sim ou não. ${HISTORIAS.length} histórias em quatro baralhos (${COMPOSICAO}), com notas, comentários e envio de histórias. Feito por Peter (@javaijafoi), São Paulo, Brasil.

Sem cadastro. Notas e comentários são anônimos. Cada carta tem um selo de origem (clássica da internet recontada com palavras próprias, adaptada de conto, original ou da comunidade). Nomes, textos e arte não vêm de nenhum jogo comercial. As páginas de cada enigma mostram só a frente; o verso fica dentro do jogo.

## Como usar
- [Pico Enigmas](${SITE}/): escolha um baralho, sorteie uma carta, mostre a frente em tela cheia e guarde o verso.
- [Como jogar](${SITE}/como-jogar/): regras em quatro passos.

## Baralhos
${BARALHOS.map(b => `- [${b.nome} (${b.publico})](${SITE}/baralho/${b.id}/): ${b.descricao}`).join('\n')}

## Enigmas (só a situação, sem a explicação)
${HISTORIAS.map(h => `- [${h.titulo}](${SITE}/enigma/${h.id}/) (nº ${num(h.id)}, link curto ${SITE}/${num(h.id)})`).join('\n')}

## Links
- [Texto completo das frentes](${SITE}/llms-full.txt): todas as situações, por baralho, sem as explicações.
- [Código](https://github.com/javaijafoi/enigmas): HTML e JavaScript puro, sem build.
- [Portfólio do autor](https://javaijafoi.dev): outros projetos.
`);

const sel = h => ORIGEM_NOME[h.origem || 'original'];
w('llms-full.txt', `# Pico Enigmas: todas as situações

> ${HISTORIAS.length} enigmas de pensamento lateral (${SITE}/). Aqui só aparece a frente de cada carta; as explicações ficam no jogo. Quem conduz responde só sim, não ou não importa.

${BARALHOS.map(b => `## Baralho ${b.nome} (${b.publico})\n${b.descricao}\n\n${HISTORIAS.filter(h => h.baralho === b.id).map(h => `### ${h.titulo} (nº ${num(h.id)}, ${sel(h)})\n${h.frente}\n${SITE}/enigma/${h.id}/`).join('\n\n')}`).join('\n\n')}
`);

// ---------- vercel.json (links curtos /NNNN) ----------
const redir = [];
for (const [de, para] of [['orbita', 'fantastico'], ['lenda', 'fantastico']]) redir.push({ source: `/baralho/${de}/`, destination: `/baralho/${para}/`, permanent: true });
const ativos = new Set(HISTORIAS.map(h => h.id));
for (const [id, n] of Object.entries(NUMS)) if (!ativos.has(id)) for (const src of [`/${n}`, `/${n}/`]) redir.push({ source: src, destination: '/', permanent: false });
for (const h of HISTORIAS) for (const src of [`/${num(h.id)}`, `/${num(h.id)}/`]) redir.push({ source: src, destination: `/enigma/${h.id}/`, permanent: false });
w('vercel.json', JSON.stringify({ trailingSlash: true, redirects: redir, headers: [
  { source: '/versos.json', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }] },
  { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }] }, null, 2) + '\n');

// ---------- favicon ----------
const g = svgIcone('olho', 1).match(/d="([^"]+)"/)[1];
w('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges"><rect width="12" height="12" fill="#0e1230"/><rect x=".5" y=".5" width="11" height="11" fill="none" stroke="#ffc233"/><path transform="translate(1 1)" d="${g}" fill="#ffc233"/></svg>\n`);
console.log('ok:', urls.length, 'páginas,', HISTORIAS.length, 'cartas');
