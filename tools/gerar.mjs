// Gera cartas.js, versos.json e todas as páginas estáticas (SEO) em todas as línguas,
// a partir de fonte/historias.mjs (português) e fonte/i18n/<língua>.mjs (textos e traduções).
// Uso: node tools/gerar.mjs
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { BARALHOS, HISTORIAS } from '../fonte/historias.mjs';
import { LINGUAS } from '../fonte/i18n/index.mjs';
import { svgIcone } from '../icones.js';

const SITE = 'https://enigmas.javaijafoi.dev';
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const w = (p, c) => { mkdirSync(p.split('/').slice(0, -1).join('/') || '.', { recursive: true }); writeFileSync(p, c); };
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const corte = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
const slugify = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
const ORIGENS = ['classica', 'adaptada', 'original', 'comunidade'];
const contagem = Object.fromEntries(ORIGENS.map(o => [o, HISTORIAS.filter(h => (h.origem || 'original') === o).length]));

// ---------- dados por língua ----------
// Português é a fonte. As outras línguas trazem `baralhos` e `historias` traduzidos;
// o que faltar numa tradução cai no português (e o teste avisa).
let SLUG_EN = null;   // 'en' vem antes das línguas não latinas em LINGUAS
const LATINO = new Set(['pt', 'en', 'es', 'fr', 'de']);
function montar(L) {
  const base = L.codigo === 'pt' ? '' : '/' + L.codigo;
  const tr = (h, o) => o ? { ...h, titulo: o[0], frente: o[1], verso: o[2], dicas: o[3] } : h;
  const baralhos = BARALHOS.map(b => ({ ...b, ...(L.baralhos?.[b.id] || {}) }));
  const historias = HISTORIAS.map(h => tr(h, L.historias?.[h.id]));
  // slugs: português usa o id; línguas de alfabeto latino, o título traduzido; as demais, o slug inglês
  const slugs = (lista, campo) => { const vistos = new Set(); return Object.fromEntries(lista.map(x => { let s = L.codigo === 'pt' ? x.id : slugify(x[campo]) || x.id; while (vistos.has(s)) s += '-2'; vistos.add(s); return [x.id, s]; })); };
  const en = LATINO.has(L.codigo) ? null : SLUG_EN;
  const slugH = en ? en.h : slugs(historias, 'titulo'), slugB = en ? en.b : slugs(baralhos, 'nome');
  if (L.codigo === 'en') SLUG_EN = { h: slugH, b: slugB };
  const u = {
    home: base + '/',
    como: `${base}/${L.seg.comoJogar}/`,
    baralho: id => `${base}/${L.seg.baralho}/${slugB[id]}/`,
    enigma: id => `${base}/${L.seg.enigma}/${slugH[id]}/`,
    curto: id => `${base}/${num(id)}`,
  };
  return { L, base, baralhos, historias, u, dir: base ? base.slice(1) + '/' : '' };
}
const TODAS = LINGUAS.map(montar);

// serializa objetos com funções (os textos da interface usam funções para plural e números)
const serial = v => typeof v === 'function' ? v.toString() : Array.isArray(v) ? `[${v.map(serial).join(',')}]` : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}:${serial(x)}`).join(',')}}` : JSON.stringify(v);

const urls = [];   // [chave da página, língua, caminho]
const alternativas = chave => TODAS.map(D => [D.L, caminhoDe(D, chave)]);
function caminhoDe(D, chave) {
  const [tipo, id] = chave.split(':');
  return tipo === 'home' ? D.u.home : tipo === 'como' ? D.u.como : tipo === 'baralho' ? D.u.baralho(id) : D.u.enigma(id);
}

for (const D of TODAS) {
  const { L, u, baralhos, historias, dir } = D, S = L.site;
  const deck = id => baralhos.find(b => b.id === id);
  const caps = s => L.pixel ? semAcento(s) : s;
  const COMPOSICAO = S.composicao(contagem);
  const lingua = L.html;

  // ---------- dados do jogo ----------
  const cartas = historias.map(({ id, baralho, genero, dif, icone, titulo, frente, origem = 'original', autor }) => ({ id, n: num(id), baralho, ...(genero ? { genero } : {}), dif, icone, titulo, frente, origem, ...(autor ? { autor } : {}) }));
  const Linfo = { codigo: L.codigo, html: L.html, dir: L.dir, base: D.base, pixel: L.pixel, comoJogar: u.como };
  w(dir + 'cartas.js', `// GERADO por tools/gerar.mjs. Não editar à mão (edite fonte/historias.mjs ou fonte/i18n/).\nexport const BARALHOS = ${JSON.stringify(baralhos)};\nexport const CARTAS = ${JSON.stringify(cartas)};\nexport const L = ${JSON.stringify(Linfo)};\nexport const T = ${serial(L.ui)};\n`);
  w(dir + 'versos.json', JSON.stringify(Object.fromEntries(historias.map(h => [h.id, { verso: h.verso, dicas: h.dicas }]))));

  // ---------- casca HTML ----------
  function pagina({ chave, titulo, desc, corpo, jsonld, app = false, tela = '' }) {
    if (desc.length > 158) throw new Error('meta description > 158: ' + L.codigo + ' ' + chave + ' (' + desc.length + ')');
    const caminho = caminhoDe(D, chave), url = SITE + caminho, alt = alternativas(chave);
    urls.push([chave, L, caminho]);
    const ogImg = existsSync(`og-${L.codigo}.png`) ? `${SITE}/og-${L.codigo}.png` : `${SITE}/og.png`;
    return `<!doctype html>
<html lang="${lingua}"${L.dir === 'rtl' ? ' dir="rtl"' : ''}${L.pixel ? '' : ' data-px="0"'}${D.base ? ` data-base="${D.base}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0e1230">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${alt.map(([l, c]) => `<link rel="alternate" hreflang="${l.html}" href="${SITE}${c}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}${alt[0][1]}">
<link rel="alternate" type="text/plain" href="${D.base}/llms.txt" title="llms.txt">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="author" content="Peter (@javaijafoi)">
<meta property="og:type" content="website"><meta property="og:site_name" content="Pico Enigmas"><meta property="og:locale" content="${L.og}">
${TODAS.filter(o => o !== D).map(o => `<meta property="og:locale:alternate" content="${o.L.og}">`).join('')}
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImg}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(S.ogAlt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(titulo)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${ogImg}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/ps2p.woff2" as="font" type="font/woff2" crossorigin>
${L.pixel ? '<link rel="preload" href="/fonts/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>\n' : ''}<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<link rel="stylesheet" href="/style.css">
</head>
<body${tela ? ` data-tela="${tela}"` : ''}>
<header class="topo"><a class="logo" href="${u.home}" lang="pt">${svgIcone('olho', 3, 'currentColor')}<span>ENIGMAS</span></a>
<nav class="nav" aria-label="${esc(S.navLabel)}"><a href="${u.home}">${esc(S.nav[0])}</a><a href="${u.como}">${esc(S.nav[1])}</a><a href="${u.home}#/enviar">${esc(S.nav[2])}</a></nav>
<details class="lingua"><summary aria-label="${esc(S.idioma)}">${svgIcone('globo', 2)}<span>${L.codigo.toUpperCase()}</span></summary><ul>${alt.map(([l, c]) => `<li><a href="${c}" hreflang="${l.html}" lang="${l.html}" data-l="${l.codigo}"${l === L ? ' aria-current="true"' : ''}>${esc(l.nome)}</a></li>`).join('')}</ul></details></header>
<main>${app ? `<div id="app">${corpo}</div>` : corpo}</main>
<footer class="rodape"><p>${S.rodape}</p></footer>
<script>document.querySelectorAll('[data-l]').forEach(function(a){a.addEventListener('click',function(){document.cookie='lang='+a.dataset.l+';path=/;max-age=31536000;samesite=lax';if(location.hash.length>2)a.href=a.getAttribute('href')+location.hash})})</script>
${app ? '<script type="module" src="/app.js"></script>\n' : ''}<script src="/feedback.js" data-app="enigmas" data-pos="left" defer></script>
</body>
</html>
`;
  }
  const arq = (caminho) => caminho.replace(/^\//, '') + 'index.html';
  const autor = { '@type': 'Person', name: 'Peter', url: 'https://javaijafoi.dev', sameAs: ['https://github.com/javaijafoi'] };
  const migalhas = itens => ({ '@type': 'BreadcrumbList', itemListElement: itens.map(([name, caminho], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + caminho })) });
  const deckCards = baralhos.map(b => {
    const n = historias.filter(h => h.baralho === b.id).length;
    return `<a class="deck" style="--d:${b.cor};--df:${b.fundo}" href="${u.baralho(b.id)}">${svgIcone(b.icone, 6)}<h3>${esc(caps(b.nome))}</h3><p class="pub">${esc(b.publico)}</p><p>${esc(b.descricao)}</p><span class="num">${S.nEnigmas(n)}</span></a>`;
  }).join('\n');
  const SITE_ID = SITE + D.base + '/#site';

  // ---------- home ----------
  const H = S.home, N = HISTORIAS.length;
  w(arq(u.home), pagina({
    chave: 'home', titulo: H.titulo, desc: H.desc(N), app: true,
    jsonld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebApplication', '@id': SITE + D.base + '/#app', name: 'Pico Enigmas', url: SITE + u.home, applicationCategory: 'GameApplication', operatingSystem: H.so, inLanguage: lingua, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: L.codigo === 'pt' ? 'BRL' : 'USD' }, author: autor, codeRepository: 'https://github.com/javaijafoi/enigmas', image: SITE + '/og.png',
        description: H.appDesc(N, COMPOSICAO), featureList: H.features },
      { '@type': 'WebSite', '@id': SITE_ID, url: SITE + u.home, name: 'Pico Enigmas', inLanguage: lingua },
      { '@type': 'FAQPage', mainEntity: S.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: typeof a === 'function' ? a(COMPOSICAO) : a } })) },
    ] },
    corpo: `<h1>${esc(H.h1)}</h1>
<p class="lede">${esc(H.lede(N, COMPOSICAO))}</p>
<div class="decks">
${deckCards}
</div>
<p>${H.p(u.como)}</p>
<noscript><p class="aviso">${esc(H.noscript)}</p></noscript>`,
  }));

  // ---------- como jogar ----------
  const C = S.como;
  w(arq(u.como), pagina({
    chave: 'como', titulo: C.titulo, desc: C.desc,
    jsonld: { '@context': 'https://schema.org', '@type': 'HowTo', name: C.nome, inLanguage: lingua, step: C.passos.map(([name, text]) => ({ '@type': 'HowToStep', name, text })) },
    corpo: `${C.intro}
${S.exemplo}
${C.fim}
<div class="decks">${deckCards}</div>
<p><a class="btn" href="${u.home}">${esc(C.abrir)}</a></p>`,
  }));

  // ---------- baralhos ----------
  const B = S.baralho;
  for (const b of baralhos) {
    const hs = historias.filter(h => h.baralho === b.id);
    const base = u.baralho(b.id);
    w(arq(base), pagina({
      chave: 'baralho:' + b.id, titulo: B.titulo(b, hs.length), desc: corte(B.desc(b, hs.length), 158),
      jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: B.nome(b), url: SITE + base, inLanguage: lingua, isPartOf: { '@id': SITE_ID }, breadcrumb: migalhas([[B.raiz, u.home], [b.nome, base]]), mainEntity: { '@type': 'ItemList', numberOfItems: hs.length, itemListElement: hs.map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: h.titulo, url: SITE + u.enigma(h.id) })) } },
      corpo: `<div style="--d:${b.cor};--df:${b.fundo}"><p class="migalha"><a href="${u.home}">${esc(B.raiz)}</a> › ${esc(b.nome)}</p>
<h1>${esc(B.h1(b))}</h1><p class="lede">${esc(b.descricao)}</p>
<div class="acoes"><a class="btn" href="${u.home}#/b/${b.id}">${esc(B.jogar)}</a></div>
<h2>${esc(B.os(hs.length))}</h2><p class="mini">${esc(B.so)}</p>
<ul class="lista">${hs.map(h => `<li>${svgIcone(h.icone, 3)}<a href="${u.enigma(h.id)}">${esc(h.titulo)}</a></li>`).join('')}</ul></div>`,
    }));
  }

  // ---------- enigmas (só a frente: sem spoiler) ----------
  const E = S.enigma, guiaCurto = S.guiaCurto(u.como);
  const vizinhas = h => {
    const hs = historias.filter(x => x.baralho === h.baralho), i = hs.findIndex(x => x.id === h.id);
    const outras = [1, 2, 3].map(k => hs[(i + k) % hs.length]).filter((x, j, a) => x.id !== h.id && a.indexOf(x) === j);
    return outras.length ? `<p class="mini rec-mais">${esc(E.mais)} ${outras.map(x => `<a href="${u.enigma(x.id)}">${esc(x.titulo)}</a>`).join(' · ')}</p>\n` : '';
  };
  for (const h of historias) {
    const b = deck(h.baralho), base = u.enigma(h.id);
    w(arq(base), pagina({
      chave: 'enigma:' + h.id, titulo: E.titulo(h.titulo), desc: corte(E.desc(h.frente), 158),
      jsonld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CreativeWork', name: h.titulo, text: h.frente, url: SITE + base, identifier: String(num(h.id)), inLanguage: lingua, genre: b.publico, isAccessibleForFree: true, ...((h.origem || 'original') === 'original' ? { author: autor } : {}), publisher: autor, isPartOf: { '@type': 'CollectionPage', name: B.nome(b), url: SITE + u.baralho(b.id) } }, migalhas([[B.raiz, u.home], [b.nome, u.baralho(b.id)], [h.titulo, base]])] },
      tela: 'convite',
      corpo: `<div class="rec" style="--d:${b.cor};--df:${b.fundo}">
<p class="rec-de">${esc(E.chamaram)}</p>
<div class="rec-card">
<article class="carta" id="rec-frente">${svgIcone(h.icone, 6)}<h1 class="tit" style="font-size:16px">${esc(caps(h.titulo))}</h1><p class="txt">${esc(h.frente)}</p><div class="rod"><span>${esc(b.nome)} · ${E.no} ${num(h.id)}</span><span>${S.difs[h.dif - 1]}</span></div></article>
<article class="carta verso" id="rec-guia" hidden aria-label="${esc(E.comoJogar)}"><h2 class="tit" style="margin:0 0 12px">${esc(E.comoJogarCaps)}</h2>${guiaCurto}</article>
</div>
<div class="barra rec-barra"><button class="btn sec" id="rec-alterna" type="button" aria-expanded="false"><span>❓</span><small>${esc(E.comoJogar)}</small></button><a class="btn" href="${u.home}#/b/${b.id}">▶<small>${esc(E.jogarTambem)}</small></a></div>
<p class="mini rec-mais">${S.origemFrase[h.origem || 'original']} ${E.link(num(h.id), 'enigmas.javaijafoi.dev' + u.curto(h.id))}</p>
${vizinhas(h)}<p class="mini rec-mais"><a href="${u.baralho(b.id)}">${esc(B.nome(b))}</a> · <a href="${u.como}">${esc(E.comoJogar)}</a> · <a href="${u.home}">${esc(E.todos)}</a></p></div>
<script>(function(){var f=document.getElementById('rec-frente'),g=document.getElementById('rec-guia'),b=document.getElementById('rec-alterna');if(!b)return;b.onclick=function(){var v=!g.hidden;g.hidden=v;f.hidden=!v;b.setAttribute('aria-expanded',String(!v));b.querySelector('small').textContent=v?${JSON.stringify(E.comoJogar)}:${JSON.stringify(E.voltar)};b.querySelector('span').textContent=v?'❓':${JSON.stringify(L.dir === 'rtl' ? '➡' : '⬅')};window.scrollTo(0,0)}})()</script>`,
    }));
  }

  // ---------- llms.txt e llms-full.txt (por língua) ----------
  const M = S.llms;
  w(dir + 'llms.txt', `# Pico Enigmas

> ${M.resumo(N, COMPOSICAO)}

${M.sobre}

## ${M.comoUsar}
- [Pico Enigmas](${SITE}${u.home}): ${M.usoJogo}
- [${S.nav[1]}](${SITE}${u.como}): ${M.usoRegras}

## ${M.baralhos}
${baralhos.map(b => `- [${b.nome} (${b.publico})](${SITE}${u.baralho(b.id)}): ${b.descricao}`).join('\n')}

## ${M.enigmas}
${historias.map(h => `- [${h.titulo}](${SITE}${u.enigma(h.id)}) (${M.item(num(h.id), SITE + u.curto(h.id))})`).join('\n')}

## ${M.links}
- [${M.completo}](${SITE}${D.base}/llms-full.txt): ${M.completoDesc}
- [${M.codigo}](https://github.com/javaijafoi/enigmas): ${M.codigoDesc}
- [${M.portfolio}](https://javaijafoi.dev): ${M.portfolioDesc}

## ${M.linguas}
${TODAS.filter(o => o !== D).map(o => `- [${o.L.nome}](${SITE}${o.base}/llms.txt)`).join('\n')}
`);
  w(dir + 'llms-full.txt', `# ${M.fullTitulo}

> ${M.fullResumo(N, SITE + u.home)}

${baralhos.map(b => `## ${M.fullBaralho(b)}\n${b.descricao}\n\n${historias.filter(h => h.baralho === b.id).map(h => `### ${h.titulo} (${E.no} ${num(h.id)}, ${S.origemNome[h.origem || 'original']})\n${h.frente}\n${SITE}${u.enigma(h.id)}`).join('\n\n')}`).join('\n\n')}
`);
}

// ---------- sitemap (com hreflang), robots ----------
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(([chave, , c]) => `<url><loc>${SITE}${c}</loc>${alternativas(chave).map(([l, a]) => `<xhtml:link rel="alternate" hreflang="${l.html}" href="${SITE}${a}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${caminhoDe(TODAS[0], chave)}"/></url>`).join('\n')}\n</urlset>\n`);
w('robots.txt', `User-agent: *\nAllow: /\n\n${['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'].map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nSitemap: ${SITE}/sitemap.xml\n`);

// ---------- vercel.json: língua automática na raiz e links curtos /NNNN ----------
// Na raiz "/": quem já escolheu uma língua (cookie `lang`) vai para ela; quem nunca escolheu
// vai para a primeira língua do navegador (Accept-Language), se for uma das nossas. Língua que
// não temos cai no inglês. Português e robôs sem Accept-Language (como o Googlebot) ficam na raiz.
const redir = [];
const outras = TODAS.filter(D => D.L.codigo !== 'pt');
for (const D of outras) redir.push({ source: '/', has: [{ type: 'cookie', key: 'lang', value: D.L.codigo }], destination: D.u.home, permanent: false });
for (const D of outras) redir.push({ source: '/', missing: [{ type: 'cookie', key: 'lang' }], has: [{ type: 'header', key: 'accept-language', value: `^\\s*${D.L.codigo}(?![a-zA-Z]).*` }], destination: D.u.home, permanent: false });
redir.push({ source: '/', missing: [{ type: 'cookie', key: 'lang' }], has: [{ type: 'header', key: 'accept-language', value: '^\\s*(?!pt(?![a-zA-Z]))[a-zA-Z]{2,3}(?![a-zA-Z]).*' }], destination: '/en/', permanent: false });
for (const [de, para] of [['orbita', 'fantastico'], ['lenda', 'fantastico']]) redir.push({ source: `/baralho/${de}/`, destination: `/baralho/${para}/`, permanent: true });
const ativos = new Set(HISTORIAS.map(h => h.id));
for (const [id, n] of Object.entries(NUMS)) if (!ativos.has(id)) for (const src of [`/${n}`, `/${n}/`]) redir.push({ source: src, destination: '/', permanent: false });
for (const D of TODAS) for (const h of HISTORIAS) for (const src of [D.u.curto(h.id), D.u.curto(h.id) + '/']) redir.push({ source: src, destination: D.u.enigma(h.id), permanent: false });
if (redir.length > 2000) throw new Error('vercel.json passa do limite de regras: ' + redir.length);
w('vercel.json', JSON.stringify({ trailingSlash: true, redirects: redir, headers: [
  { source: '/versos.json', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }] },
  { source: '/:lang/versos.json', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600' }] },
  { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  { source: '/', headers: [{ key: 'Vary', value: 'Accept-Language, Cookie' }] }] }, null, 2) + '\n');

// ---------- favicon ----------
const g = svgIcone('olho', 1).match(/d="([^"]+)"/)[1];
w('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges"><rect width="12" height="12" fill="#0e1230"/><rect x=".5" y=".5" width="11" height="11" fill="none" stroke="#ffc233"/><path transform="translate(1 1)" d="${g}" fill="#ffc233"/></svg>\n`);
console.log('ok:', urls.length, 'páginas em', TODAS.length, 'línguas,', HISTORIAS.length, 'cartas,', redir.length, 'redirecionamentos');
