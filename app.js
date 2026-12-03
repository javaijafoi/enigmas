// Língua da página: <html data-base="/en"> nas outras línguas; sem atributo, português na raiz.
const BASE = document.documentElement.dataset.base || '';
const { BARALHOS, CARTAS, T, L } = await import(BASE + '/cartas.js');
import { svgIcone } from './icones.js';
import { Sala } from './sala.js';
import * as nuvem from './nuvem.js';

const $app = document.getElementById('app');
const sala = new Sala(CARTAS);
const porId = Object.fromEntries(CARTAS.flatMap(c => [[c.id, c], [String(c.n), c]]));
const deckDe = id => BARALHOS.find(b => b.id === id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const semAcento = s => L.pixel ? s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase() : s;
const decimal = x => x.toLocaleString(L.html, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const ORIGENS = { adaptada: ['livro', ...T.seloOrigem.adaptada], classica: ['globo', ...T.seloOrigem.classica], original: ['faisca', ...T.seloOrigem.original], comunidade: ['gente', ...T.seloOrigem.comunidade] };
const GENEROS = { ficcao: ['lua', ...T.seloGenero.ficcao], fantasia: ['chave', ...T.seloGenero.fantasia], sobrenatural: ['olho', ...T.seloGenero.sobrenatural] };
const seloGen = c => { const g = GENEROS[c.genero]; return g ? `<span class="selo" title="${g[1]}">${svgIcone(g[0], 2)}${g[2]}</span>` : ''; };
const selo = c => { const o = ORIGENS[c.origem] || ORIGENS.original; return `${seloGen(c)}<span class="selo" title="${o[1]}">${svgIcone(o[0], 2)}${o[2]}</span>`; };
const DIFS = { 1: T.difs[1], 2: T.difs[2], 3: T.difs[3] };
const pips = n => `<span class="pips" title="${T.difTitulo(DIFS[n])}" aria-label="${T.difTitulo(DIFS[n])}">${[1, 2, 3].map(i => `<i class="pip${i > n ? ' off' : ''}"></i>`).join('')}</span>`;
const estilo = id => { const b = deckDe(id); return b ? `--d:${b.cor};--df:${b.fundo}` : ''; };
let resumo = {}, minhas = {};

// ---- versos: só são baixados quando alguém pede a explicação ----
let versosP = null;
const Versos = { obter(id) { versosP = versosP || fetch(BASE + '/versos.json').then(r => r.json()); return versosP.then(v => v[id]); } };

const nota = r => r && r.qtd ? `★ ${decimal(r.media)} (${r.qtd})` : '';
const titulo = t => { document.title = T.titulo(t); };

// ---------------- telas ----------------
function telaHome() {
  titulo(T.homeTitulo);
  const dec = BARALHOS.map(b => {
    const n = CARTAS.filter(c => c.baralho === b.id).length;
    const vistos = CARTAS.filter(c => c.baralho === b.id && sala.estado.vistos.includes(c.id)).length;
    return `<a class="deck" style="${estilo(b.id)}" href="#/b/${b.id}">${svgIcone(b.icone || 'olho', 4)}
      <h3>${esc(b.nome)}</h3><p class="pub">${esc(b.curto || b.publico)}</p><p>${esc(b.descricao)}</p>
      <span class="num">${T.nEnigmas(n)}${vistos ? ` · ${T.nJogados(vistos)}` : ''}</span></a>`;
  }).join('');
  $app.innerHTML = `<div class="home"><h1>Pico Enigmas</h1>
  <p class="lede">${T.lede}</p>
  <button class="btn jogar" data-acao="misto">${T.jogarAgora}</button>
  <p class="ou">${T.ouEscolha}</p>
  <div class="decks">${dec}</div>
  <p class="mini rodinha"><a href="${L.comoJogar}">${T.comoJogar}</a><a href="#/enviar">${T.enviarHistoria}</a><a href="#" data-acao="numero">${T.tenhoNumero}</a></p>
  <form id="fn" class="extra" hidden><div><label for="nn">${T.numeroCarta}</label><input id="nn" aria-label="${T.numeroCarta}" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="3333"></div><button class="btn sec" type="submit">${T.abrir}</button><span id="nm" class="erro" role="status"></span></form></div>`;
  $app.querySelector('[data-acao=numero]').onclick = e => { e.preventDefault(); const f = $app.querySelector('#fn'); f.hidden = !f.hidden; if (!f.hidden) $app.querySelector('#nn').focus(); };
  $app.querySelector('[data-acao=misto]').onclick = () => { sala.despachar({ t: 'baralho', id: 'todos' }); sala.despachar({ t: 'dif', v: 0 }); sala.despachar({ t: 'origem', v: '' }); sala.despachar({ t: 'genero', v: '' }); sortear(); };
  $app.querySelector('#fn').onsubmit = e => { e.preventDefault(); const n = $app.querySelector('#nn').value.trim(); if (porId[n] && /^\d{4}$/.test(n)) location.hash = '#/carta/' + porId[n].id; else $app.querySelector('#nm').textContent = T.naoAchei; };
}

function sortear() {
  const e = sala.despachar({ t: 'sortear' });
  if (e.carta) location.hash = '#/carta/' + e.carta;
  else { alert(T.acabaram); location.hash = '#/b/' + e.baralho; }
}

function telaBaralho(id) {
  const b = id === 'todos' ? { id: 'todos', ...T.misto } : deckDe(id);
  if (!b) return location.hash = '#/';
  sala.despachar({ t: 'baralho', id });
  titulo(T.baralho(b.nome));
  const todas = CARTAS.filter(c => id === 'todos' || c.baralho === id);
  const lista = todas.filter(c => (!sala.estado.dif || c.dif === sala.estado.dif) && (!sala.estado.origem || c.origem === sala.estado.origem) && (!sala.estado.genero || c.genero === sala.estado.genero));
  const rest = sala.restantes.length;
  const jogou = sala.estado.vistos.some(i => porId[i] && (id === 'todos' || porId[i].baralho === id));
  $app.innerHTML = `<div style="${estilo(id)}">
  <div class="bar" style="display:flex;justify-content:space-between;align-items:center"><a class="btn sec" style="padding:4px 16px;margin:0;box-shadow:none;font-size:16px" href="#/">${T.baralhos}</a></div>
  <h1 style="margin:16px 0 8px">${esc(b.nome)}: ${esc(b.publico)}</h1>
  <button class="btn" data-acao="sortear" style="width:100%" ${rest ? '' : 'disabled'}>${T.sortear(rest)}</button>
  <details class="filtros-det"${sala.estado.dif || sala.estado.origem || sala.estado.genero ? ' open' : ''}><summary>${T.filtros}</summary>
  <div class="filtros" role="group" aria-label="${T.dificuldade}">${[0, 1, 2, 3].map(v => [v, T.difs[v]]).map(([v, t]) => `<button class="btn sec" aria-pressed="${sala.estado.dif === v}" data-dif="${v}">${t}</button>`).join('')}${jogou ? '<button class="btn sec" data-acao="reiniciar">${T.embaralhar}</button>' : ''}</div>
  <div class="filtros" role="group" aria-label="${T.origem}">${['', 'classica', 'adaptada', 'original', 'comunidade'].map((v, i) => [v, T.origens[i]]).map(([v, t]) => `<button class="btn sec" aria-pressed="${sala.estado.origem === v}" data-org="${v}">${t}</button>`).join('')}</div>
${todas.some(c => c.genero) ? `<div class="filtros" role="group" aria-label="${T.genero}">${['', 'ficcao', 'fantasia', 'sobrenatural'].map((v, i) => [v, T.generos[i]]).map(([v, t]) => `<button class="btn sec" aria-pressed="${sala.estado.genero === v}" data-gen="${v}">${t}</button>`).join('')}</div>` : ''}
  </details>
  <h2 style="margin-top:16px;font-size:16px">${T.ouCarta}</h2>
  <ul class="lista">${lista.map(c => `<li style="${estilo(c.baralho)}">${svgIcone(c.icone, 3)}<a href="#/carta/${c.id}">${esc(c.titulo)}</a>${selo(c)}${pips(c.dif)}<span class="nota">${esc(nota(resumo[c.id]))}</span>${sala.estado.vistos.includes(c.id) ? `<span class="visto">${T.jogada}</span>` : ''}</li>`).join('')}</ul></div>`;
  $app.querySelectorAll('[data-dif]').forEach(el => el.onclick = () => { sala.despachar({ t: 'dif', v: +el.dataset.dif }); telaBaralho(id); });
  $app.querySelectorAll('[data-gen]').forEach(el => el.onclick = () => { sala.despachar({ t: 'genero', v: el.dataset.gen }); telaBaralho(id); });
  $app.querySelectorAll('[data-org]').forEach(el => el.onclick = () => { sala.despachar({ t: 'origem', v: el.dataset.org }); telaBaralho(id); });
  $app.querySelector('[data-acao=sortear]').onclick = sortear;
  const r = $app.querySelector('[data-acao=reiniciar]'); if (r) r.onclick = () => { sala.despachar({ t: 'reiniciar' }); telaBaralho(id); };
}

// ---- tela de jogo: frente grande + botões; o verso fica atrás de uma confirmação dupla ----
let versoAberto = false, dicaN = 0, cartaAtual = null;
function telaCarta(id) {
  const c = porId[id];
  if (!c) return location.hash = '#/';
  id = c.id;
  sala.despachar({ t: 'escolher', id });
  cartaAtual = c; versoAberto = false; dicaN = 0;
  titulo(c.titulo);
  desenhaCarta();
}

const tam = t => t.length <= 110 ? 'm' : t.length > 230 ? 'g' : '';
function desenhaCarta() {
  const c = cartaAtual, b = deckDe(c.baralho);
  const topo = `<div class="bar"><a class="btn sec ico" href="#/b/${c.baralho}" aria-label="${esc(T.voltarBaralho(b.nome))}">‹</a><span class="mini">${esc(b.nome)} · ${T.no} ${c.n}</span>${versoAberto ? '<span class="ico-vazio"></span>' : `<button class="btn sec ico" data-acao="tela" aria-label="${T.telaCheia}">⛶</button>`}</div>`;
  if (!versoAberto) {
    $app.innerHTML = `<div class="jogo" style="${estilo(c.baralho)}">${topo}
    <article class="carta" aria-label="${T.frenteLabel}">${svgIcone(c.icone, 6)}<h1 class="tit" style="font-size:16px">${esc(semAcento(c.titulo))}</h1>
      <p class="txt ${tam(c.frente)}">${esc(c.frente)}</p><div class="rod"><span>${selo(c)}</span>${pips(c.dif)}</div></article>
    <div class="barra"><button class="btn sec" data-acao="compartilhar">📲<small>${T.convidar}</small></button><button class="btn" data-acao="verso">🔒<small>${T.verVerso}</small></button><button class="btn sec" data-acao="proxima">🎲<small>${T.outra}</small></button></div></div>`;
    $app.querySelector('[data-acao=tela]').onclick = () => abrirTela(c);
    $app.querySelector('[data-acao=compartilhar]').onclick = () => compartilhar(c);
    $app.querySelector('[data-acao=verso]').onclick = pedirVerso;
  } else desenhaVerso(topo);
  $app.querySelector('[data-acao=proxima]').onclick = sortear;
}

// dupla confirmação: botão "Ver verso" + caixa "Sim, revelar"
function pedirVerso() {
  const m = document.createElement('div');
  m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = `<div class="caixa"><h2>${T.verVersoQ}</h2><p>${T.verVersoP}</p><div class="acoes"><button class="btn sec" data-n>${T.cancelar}</button><button class="btn" data-s>${T.simRevelar}</button></div></div>`;
  document.body.appendChild(m);
  const fecha = () => m.remove();
  m.querySelector('[data-n]').onclick = fecha; m.querySelector('[data-n]').focus();
  m.onclick = e => { if (e.target === m) fecha(); };
  m.querySelector('[data-s]').onclick = async () => {
    const btn = m.querySelector('[data-s]'); btn.disabled = true;
    try { cartaVerso = await Versos.obter(cartaAtual.id); versoAberto = true; fecha(); desenhaCarta(); }
    catch { btn.disabled = false; m.querySelector('p').textContent = T.erroVerso; }
  };
}
let cartaVerso = null;
function desenhaVerso(topo) {
  const c = cartaAtual, v = cartaVerso, b = deckDe(c.baralho), mine = minhas[c.id] || 0;
  $app.innerHTML = `<div class="jogo" style="${estilo(c.baralho)}">${topo}
  <article class="carta verso" aria-label="${T.versoLabel}"><h2 class="tit" style="margin:0 0 12px">${T.explicacao}</h2><p class="txt ${tam(v.verso)}">${esc(v.verso)}</p>
    ${v.dicas.slice(0, dicaN).map(d => `<div class="dica" style="color:var(--papel)">${esc(d)}</div>`).join('')}</article>
  <div id="aval" class="estrelas" role="radiogroup" aria-label="${T.notaQ}">${[1, 2, 3, 4, 5].map(n => `<button class="est${n <= mine ? ' on' : ''}" role="radio" aria-checked="${n === mine}" aria-label="${T.deCinco(n)}" data-n="${n}">${svgIcone('estrela', 4)}</button>`).join('')}</div>
  <div class="barra"><button class="btn sec" data-acao="frente">${L.dir === 'rtl' ? '➡' : '⬅'}<small>${T.frente}</small></button><button class="btn sec" data-acao="comentarios">💬<small>${T.comentar}</small></button><button class="btn" data-acao="proxima">🎲<small>${T.outra}</small></button></div></div>`;
  $app.querySelector('[data-acao=frente]').onclick = () => { versoAberto = false; desenhaCarta(); };
  $app.querySelector('[data-acao=comentarios]').onclick = () => { location.hash = '#/comentarios/' + c.id; };
  $app.querySelectorAll('.est').forEach(bt => bt.onclick = async () => {
    const n = +bt.dataset.n; minhas[c.id] = n; desenhaVerso(topo);
    try { await nuvem.avaliar(c.id, n); resumo = await nuvem.resumo(true); } catch {}
  });
  if (dicaN < v.dicas.length) {
    const art = $app.querySelector('.carta.verso');
    const bt = document.createElement('button'); bt.className = 'btn sec'; bt.style.cssText = 'margin-top:12px;align-self:flex-start;padding:8px 16px';
    bt.textContent = T.dica(dicaN + 1, v.dicas.length);
    bt.onclick = () => { dicaN++; desenhaVerso(topo); }; art.appendChild(bt);
  }
}

// ---- comentários: tela própria, fora da tela de jogo ----
function telaComentarios(id) {
  const c = porId[id]; if (!c) return location.hash = '#/';
  titulo(T.comentarios(c.titulo));
  const r = resumo[c.id];
  $app.innerHTML = `<div style="${estilo(c.baralho)}"><div class="bar" style="display:flex;justify-content:space-between;align-items:center"><a class="btn sec" style="padding:4px 16px;margin:0;box-shadow:none;font-size:16px" href="#/carta/${c.id}">${T.voltarCarta}</a></div>
  <h1 style="margin:16px 0 8px">${esc(c.titulo)}</h1><p class="mini">${r && r.qtd ? T.notaVotos(decimal(r.media), r.qtd) : ''}${T.semSpoiler}</p><div id="coment"></div></div>`;
  carregaComentarios(c);
}

// ---- tela cheia só com a frente (o verso nem existe no DOM aqui) ----
let wake = null;
async function abrirTela(c) {
    const t = document.createElement('div');
  t.className = 'tela'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', T.telaLabel); t.style.cssText = estilo(c.baralho);
  t.innerHTML = `<button class="btn sec sair" aria-label="${T.sairLabel}">${T.sair}</button>${svgIcone(c.icone, 12)}<h2 class="tit">${esc(semAcento(c.titulo))}</h2><p class="txt">${esc(c.frente)}</p>`;
  document.body.appendChild(t);
  const fechar = () => { t.remove(); document.removeEventListener('keydown', tecla); document.removeEventListener('fullscreenchange', fs); if (document.fullscreenElement) document.exitFullscreen?.(); wake?.release?.(); wake = null; };
  const tecla = e => { if (e.key === 'Escape') fechar(); };
  const fs = () => { if (!document.fullscreenElement) fechar(); };
  t.querySelector('.sair').onclick = fechar; t.querySelector('.sair').focus();
  document.addEventListener('keydown', tecla);
  try { await t.requestFullscreen?.(); document.addEventListener('fullscreenchange', fs); } catch {}
  try { wake = await navigator.wakeLock?.request('screen'); } catch {}
}

function compartilhar(c) {
  // convite: só a frente da carta (o link curto leva à página sem o verso)
  const url = location.origin + BASE + '/' + c.n;
  const txt = T.convite(c.titulo, c.frente, url);
  const m = document.createElement('div');
  m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', T.convidarLabel);
  m.innerHTML = `<div class="caixa convite" style="${estilo(c.baralho)}"><h2>${T.chame}</h2>
  <div class="mini-carta">${svgIcone(c.icone, 4)}<b>${esc(c.titulo)}</b><p>${esc(c.frente)}</p></div>
  <p class="mini">${T.conviteP}</p>
  <button class="btn zap" data-z>${T.whatsapp}</button>
  <button class="btn sec" data-c>${T.copiar}</button>
  <button class="btn sec fraco" data-f>${T.agoraNao}</button></div>`;
  document.body.appendChild(m);
  const fecha = () => { m.remove(); document.removeEventListener('keydown', esc_); }, esc_ = e => { if (e.key === 'Escape') fecha(); };
  document.addEventListener('keydown', esc_);
  m.onclick = e => { if (e.target === m) fecha(); };
  m.querySelector('[data-f]').onclick = fecha;
  m.querySelector('[data-z]').onclick = () => { window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener'); fecha(); };
  m.querySelector('[data-c]').onclick = async e => { try { await navigator.clipboard.writeText(url); e.target.textContent = T.copiado; } catch { prompt(T.copie, url); } };
  m.querySelector('[data-z]').focus();
}

// ---- comentários ----
async function carregaComentarios(c) {
  const alvo = document.getElementById('coment'); if (!alvo) return;
  const lista = await nuvem.comentarios(c.id);
  let nome = ''; try { nome = localStorage.getItem('enigmas.nome') || ''; } catch {}
  alvo.innerHTML = `${lista.length ? lista.map(x => `<div class="coment"><b>${esc(x.nome || T.anonimo)}</b> <span class="mini">${new Date(x.criado).toLocaleDateString(L.html)}</span><br>${esc(x.texto)}</div>`).join('') : `<p class="mini">${T.ninguem}</p>`}
  <form id="fc"><label for="cn">${T.seuNome}</label><input id="cn" maxlength="40" value="${esc(nome)}" autocomplete="nickname">
  <label for="ct">${T.seuComentario}</label><textarea id="ct" maxlength="500" required minlength="3"></textarea>
  <div class="acoes"><button class="btn" type="submit">${T.btnComentar}</button></div><p id="fm" class="mini" role="status"></p></form>`;
  alvo.querySelector('#fc').onsubmit = async e => {
    e.preventDefault();
    const n = alvo.querySelector('#cn').value, t = alvo.querySelector('#ct').value, m = alvo.querySelector('#fm');
    try { localStorage.setItem('enigmas.nome', n); } catch {}
    try { await nuvem.comentar(c.id, n, t); await carregaComentarios(c); }
    catch (err) { m.className = 'erro'; m.textContent = err.message === 'limite' ? T.limiteComent : T.falhaComent; }
  };
}

// ---- enviar história ----
function telaEnviar() {
  titulo(T.enviarTitulo);
  $app.innerHTML = `<p class="migalha"><a href="#/">${T.baralhos.replace('‹ ', '')}</a> › ${T.enviarHistoria}</p><h1>${T.enviarTitulo}</h1>
  <p class="lede">${T.enviarLede}</p>
  <div class="aviso">${T.boaHistoria}</div>
  <div class="aviso">${T.original}</div>
  <form id="fe">
  <label for="eb">${T.qualBaralho}</label><select id="eb">${BARALHOS.map(b => `<option value="${b.id}">${esc(b.nome)}: ${esc(b.publico)}</option>`).join('')}</select>
  <label for="et">${T.tituloCampo}</label><input id="et" required minlength="3" maxlength="80">
  <label for="ef">${T.frenteCampo}</label><textarea id="ef" required minlength="20" maxlength="600"></textarea>
  <label for="ev">${T.versoCampo}</label><textarea id="ev" required minlength="20" maxlength="1500"></textarea>
  <label for="ea">${T.autorCampo}</label><input id="ea" maxlength="60" autocomplete="nickname">
  <label for="ec">${T.contatoCampo}</label><input id="ec" maxlength="120" autocomplete="email">
  <div style="position:absolute;left:-9999px" aria-hidden="true"><input id="ex" tabindex="-1" autocomplete="off"></div>
  <div class="acoes"><button class="btn" type="submit">${T.btnEnviar}</button></div><p id="em" role="status"></p></form>`;
  const f = $app.querySelector('#fe'), m = $app.querySelector('#em'), g = i => f.querySelector('#' + i).value;
  f.onsubmit = async e => {
    e.preventDefault(); if (g('ex')) return;
    m.className = 'mini'; m.textContent = T.enviando;
    try {
      await nuvem.enviarHistoria({ baralho: g('eb'), titulo: g('et'), frente: g('ef'), verso: g('ev'), autor: g('ea'), contato: g('ec') });
      f.reset(); m.className = 'ok'; m.textContent = T.recebemos;
    } catch (err) { m.className = 'erro'; m.textContent = err.message === 'limite' ? T.limiteEnvio : T.falhaEnvio; }
  };
}

// ---------------- rotas ----------------
function rota() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  document.body.dataset.tela = h[0] === 'carta' ? 'jogo' : h[0] === 'b' ? 'baralho' : h[0] || 'home';
  if (h[0] === 'b' && h[1]) telaBaralho(h[1]);
  else if (h[0] === 'carta' && h[1]) telaCarta(h[1]);
  else if (h[0] === 'comentarios' && h[1]) telaComentarios(h[1]);
  else if (h[0] === 'enviar') telaEnviar();
  else telaHome();
}
addEventListener('hashchange', rota);
rota();
Promise.all([nuvem.resumo(), nuvem.minhasNotas()]).then(([r, m]) => { resumo = r; minhas = m; if (/^#\/carta\//.test(location.hash) && versoAberto) desenhaCarta(); if (/^#\/b\//.test(location.hash)) rota(); });
