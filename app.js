import { BARALHOS, CARTAS } from './cartas.js';
import { svgIcone } from './icones.js';
import { Sala } from './sala.js';
import * as nuvem from './nuvem.js';

const $app = document.getElementById('app');
const sala = new Sala(CARTAS);
const porId = Object.fromEntries(CARTAS.flatMap(c => [[c.id, c], [String(c.n), c]]));
const deckDe = id => BARALHOS.find(b => b.id === id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const ORIGENS = { adaptada: ['livro', 'Adaptada de um conto, livro ou filme', 'Adaptada'], classica: ['globo', 'Clássica da internet', 'Clássica'], original: ['faisca', 'Original, criada para o jogo', 'Original'], comunidade: ['gente', 'Enviada pela comunidade', 'Comunidade'] };
const GENEROS = { ficcao: ['lua', 'Ficção científica', 'Ficção'], fantasia: ['chave', 'Fantasia e magia', 'Fantasia'], sobrenatural: ['olho', 'Sobrenatural e gótico', 'Sobrenatural'] };
const seloGen = c => { const g = GENEROS[c.genero]; return g ? `<span class="selo" title="${g[1]}">${svgIcone(g[0], 2)}${g[2]}</span>` : ''; };
const selo = c => { const o = ORIGENS[c.origem] || ORIGENS.original; return `${seloGen(c)}<span class="selo" title="${o[1]}">${svgIcone(o[0], 2)}${o[2]}</span>`; };
const DIFS = { 1: 'Fácil', 2: 'Médio', 3: 'Difícil' };
const pips = n => `<span class="pips" title="Dificuldade: ${DIFS[n]}" aria-label="Dificuldade: ${DIFS[n]}">${[1, 2, 3].map(i => `<i class="pip${i > n ? ' off' : ''}"></i>`).join('')}</span>`;
const estilo = id => { const b = deckDe(id); return b ? `--d:${b.cor};--df:${b.fundo}` : ''; };
let resumo = {}, minhas = {};

// ---- versos: só são baixados quando alguém pede a explicação ----
let versosP = null;
const Versos = { obter(id) { versosP = versosP || fetch('/versos.json').then(r => r.json()); return versosP.then(v => v[id]); } };

const nota = r => r && r.qtd ? `★ ${r.media.toFixed(1).replace('.', ',')} (${r.qtd})` : '';
const titulo = t => { document.title = t + ' · Pico Enigmas'; };

// ---------------- telas ----------------
function telaHome() {
  titulo('Baralhos de enigmas');
  const dec = BARALHOS.map(b => {
    const n = CARTAS.filter(c => c.baralho === b.id).length;
    const vistos = CARTAS.filter(c => c.baralho === b.id && sala.estado.vistos.includes(c.id)).length;
    return `<a class="deck" style="${estilo(b.id)}" href="#/b/${b.id}">${svgIcone(b.icone || 'olho', 4)}
      <h3>${esc(b.nome)}</h3><p class="pub">${esc(b.curto || b.publico)}</p><p>${esc(b.descricao)}</p>
      <span class="num">${n} enigmas${vistos ? ` · ${vistos} jogados` : ''}</span></a>`;
  }).join('');
  $app.innerHTML = `<div class="home"><h1>Pico Enigmas</h1>
  <p class="lede">Uma situação estranha. Façam perguntas de sim ou não até descobrir o que aconteceu.</p>
  <button class="btn jogar" data-acao="misto">▶ Jogar agora</button>
  <p class="ou">ou escolha um baralho</p>
  <div class="decks">${dec}</div>
  <p class="mini rodinha"><a href="/como-jogar/">Como jogar</a><a href="#/enviar">Enviar história</a><a href="#" data-acao="numero">Tenho um número</a></p>
  <form id="fn" class="extra" hidden><div><label for="nn">Número da carta</label><input id="nn" aria-label="Número da carta" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="3333"></div><button class="btn sec" type="submit">Abrir</button><span id="nm" class="erro" role="status"></span></form></div>`;
  $app.querySelector('[data-acao=numero]').onclick = e => { e.preventDefault(); const f = $app.querySelector('#fn'); f.hidden = !f.hidden; if (!f.hidden) $app.querySelector('#nn').focus(); };
  $app.querySelector('[data-acao=misto]').onclick = () => { sala.despachar({ t: 'baralho', id: 'todos' }); sala.despachar({ t: 'dif', v: 0 }); sala.despachar({ t: 'origem', v: '' }); sala.despachar({ t: 'genero', v: '' }); sortear(); };
  $app.querySelector('#fn').onsubmit = e => { e.preventDefault(); const n = $app.querySelector('#nn').value.trim(); if (porId[n] && /^\d{4}$/.test(n)) location.hash = '#/carta/' + porId[n].id; else $app.querySelector('#nm').textContent = 'Não achei essa carta.'; };
}

function sortear() {
  const e = sala.despachar({ t: 'sortear' });
  if (e.carta) location.hash = '#/carta/' + e.carta;
  else { alert('Acabaram as cartas deste filtro. Embaralhe de novo.'); location.hash = '#/b/' + e.baralho; }
}

function telaBaralho(id) {
  const b = id === 'todos' ? { id: 'todos', nome: 'Misto', publico: 'Todos os públicos', descricao: 'Os quatro baralhos juntos.' } : deckDe(id);
  if (!b) return location.hash = '#/';
  sala.despachar({ t: 'baralho', id });
  titulo('Baralho ' + b.nome);
  const todas = CARTAS.filter(c => id === 'todos' || c.baralho === id);
  const lista = todas.filter(c => (!sala.estado.dif || c.dif === sala.estado.dif) && (!sala.estado.origem || c.origem === sala.estado.origem) && (!sala.estado.genero || c.genero === sala.estado.genero));
  const rest = sala.restantes.length;
  const jogou = sala.estado.vistos.some(i => porId[i] && (id === 'todos' || porId[i].baralho === id));
  $app.innerHTML = `<div style="${estilo(id)}">
  <div class="bar" style="display:flex;justify-content:space-between;align-items:center"><a class="btn sec" style="padding:4px 16px;margin:0;box-shadow:none;font-size:16px" href="#/">‹ Baralhos</a></div>
  <h1 style="margin:16px 0 8px">${esc(b.nome)}: ${esc(b.publico)}</h1>
  <button class="btn" data-acao="sortear" style="width:100%" ${rest ? '' : 'disabled'}>🎲 Sortear carta (${rest} restantes)</button>
  <details class="filtros-det"${sala.estado.dif || sala.estado.origem || sala.estado.genero ? ' open' : ''}><summary>Filtros</summary>
  <div class="filtros" role="group" aria-label="Dificuldade">${[[0, 'Todas'], [1, 'Fácil'], [2, 'Médio'], [3, 'Difícil']].map(([v, t]) => `<button class="btn sec" aria-pressed="${sala.estado.dif === v}" data-dif="${v}">${t}</button>`).join('')}${jogou ? '<button class="btn sec" data-acao="reiniciar">Embaralhar</button>' : ''}</div>
  <div class="filtros" role="group" aria-label="Origem">${[['', 'Todas as origens'], ['classica', 'Clássicas'], ['adaptada', 'Adaptadas'], ['original', 'Originais'], ['comunidade', 'Comunidade']].map(([v, t]) => `<button class="btn sec" aria-pressed="${sala.estado.origem === v}" data-org="${v}">${t}</button>`).join('')}</div>
${todas.some(c => c.genero) ? `<div class="filtros" role="group" aria-label="Gênero">${[['', 'Todos os gêneros'], ['ficcao', 'Ficção'], ['fantasia', 'Fantasia'], ['sobrenatural', 'Sobrenatural']].map(([v, t]) => `<button class="btn sec" aria-pressed="${sala.estado.genero === v}" data-gen="${v}">${t}</button>`).join('')}</div>` : ''}
  </details>
  <h2 style="margin-top:16px;font-size:16px">Ou escolha uma carta</h2>
  <ul class="lista">${lista.map(c => `<li style="${estilo(c.baralho)}">${svgIcone(c.icone, 3)}<a href="#/carta/${c.id}">${esc(c.titulo)}</a>${selo(c)}${pips(c.dif)}<span class="nota">${esc(nota(resumo[c.id]))}</span>${sala.estado.vistos.includes(c.id) ? '<span class="visto">jogada</span>' : ''}</li>`).join('')}</ul></div>`;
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
  const topo = `<div class="bar"><a class="btn sec ico" href="#/b/${c.baralho}" aria-label="Voltar ao baralho ${esc(b.nome)}">‹</a><span class="mini">${esc(b.nome)} · Nº ${c.n}</span>${versoAberto ? '<span class="ico-vazio"></span>' : '<button class="btn sec ico" data-acao="tela" aria-label="Mostrar a frente em tela cheia">⛶</button>'}</div>`;
  if (!versoAberto) {
    $app.innerHTML = `<div class="jogo" style="${estilo(c.baralho)}">${topo}
    <article class="carta" aria-label="Frente da carta">${svgIcone(c.icone, 6)}<h1 class="tit" style="font-size:16px">${esc(semAcento(c.titulo))}</h1>
      <p class="txt ${tam(c.frente)}">${esc(c.frente)}</p><div class="rod"><span>${selo(c)}</span>${pips(c.dif)}</div></article>
    <div class="barra"><button class="btn sec" data-acao="compartilhar">📲<small>Convidar</small></button><button class="btn" data-acao="verso">🔒<small>Ver verso</small></button><button class="btn sec" data-acao="proxima">🎲<small>Outra</small></button></div></div>`;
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
  m.innerHTML = `<div class="caixa"><h2>Ver o verso?</h2><p>A explicação conta a resposta. Só quem conduz o jogo deve ver.</p><div class="acoes"><button class="btn sec" data-n>Cancelar</button><button class="btn" data-s>Sim, revelar</button></div></div>`;
  document.body.appendChild(m);
  const fecha = () => m.remove();
  m.querySelector('[data-n]').onclick = fecha; m.querySelector('[data-n]').focus();
  m.onclick = e => { if (e.target === m) fecha(); };
  m.querySelector('[data-s]').onclick = async () => {
    const btn = m.querySelector('[data-s]'); btn.disabled = true;
    try { cartaVerso = await Versos.obter(cartaAtual.id); versoAberto = true; fecha(); desenhaCarta(); }
    catch { btn.disabled = false; m.querySelector('p').textContent = 'Não consegui carregar a explicação. Verifique a conexão.'; }
  };
}
let cartaVerso = null;
function desenhaVerso(topo) {
  const c = cartaAtual, v = cartaVerso, b = deckDe(c.baralho), mine = minhas[c.id] || 0;
  $app.innerHTML = `<div class="jogo" style="${estilo(c.baralho)}">${topo}
  <article class="carta verso" aria-label="Verso da carta"><h2 class="tit" style="margin:0 0 12px">A EXPLICACAO</h2><p class="txt ${tam(v.verso)}">${esc(v.verso)}</p>
    ${v.dicas.slice(0, dicaN).map(d => `<div class="dica" style="color:var(--papel)">${esc(d)}</div>`).join('')}</article>
  <div id="aval" class="estrelas" role="radiogroup" aria-label="Que nota você dá?">${[1, 2, 3, 4, 5].map(n => `<button class="est${n <= mine ? ' on' : ''}" role="radio" aria-checked="${n === mine}" aria-label="${n} de 5" data-n="${n}">${svgIcone('estrela', 4)}</button>`).join('')}</div>
  <div class="barra"><button class="btn sec" data-acao="frente">⬅<small>Frente</small></button><button class="btn sec" data-acao="comentarios">💬<small>Comentar</small></button><button class="btn" data-acao="proxima">🎲<small>Outra</small></button></div></div>`;
  $app.querySelector('[data-acao=frente]').onclick = () => { versoAberto = false; desenhaCarta(); };
  $app.querySelector('[data-acao=comentarios]').onclick = () => { location.hash = '#/comentarios/' + c.id; };
  $app.querySelectorAll('.est').forEach(bt => bt.onclick = async () => {
    const n = +bt.dataset.n; minhas[c.id] = n; desenhaVerso(topo);
    try { await nuvem.avaliar(c.id, n); resumo = await nuvem.resumo(true); } catch {}
  });
  if (dicaN < v.dicas.length) {
    const art = $app.querySelector('.carta.verso');
    const bt = document.createElement('button'); bt.className = 'btn sec'; bt.style.cssText = 'margin-top:12px;align-self:flex-start;padding:8px 16px';
    bt.textContent = `💡 Dica para a mesa (${dicaN + 1}/${v.dicas.length})`;
    bt.onclick = () => { dicaN++; desenhaVerso(topo); }; art.appendChild(bt);
  }
}

// ---- comentários: tela própria, fora da tela de jogo ----
function telaComentarios(id) {
  const c = porId[id]; if (!c) return location.hash = '#/';
  titulo('Comentários: ' + c.titulo);
  const r = resumo[c.id];
  $app.innerHTML = `<div style="${estilo(c.baralho)}"><div class="bar" style="display:flex;justify-content:space-between;align-items:center"><a class="btn sec" style="padding:4px 16px;margin:0;box-shadow:none;font-size:16px" href="#/carta/${c.id}">‹ Voltar à carta</a></div>
  <h1 style="margin:16px 0 8px">${esc(c.titulo)}</h1><p class="mini">${r && r.qtd ? `Nota ${r.media.toFixed(1).replace('.', ',')} (${r.qtd} ${r.qtd === 1 ? 'voto' : 'votos'}). ` : ''}Sem spoiler da explicação, por favor.</p><div id="coment"></div></div>`;
  carregaComentarios(c);
}

// ---- tela cheia só com a frente (o verso nem existe no DOM aqui) ----
let wake = null;
async function abrirTela(c) {
    const t = document.createElement('div');
  t.className = 'tela'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Carta em tela cheia'); t.style.cssText = estilo(c.baralho);
  t.innerHTML = `<button class="btn sec sair" aria-label="Sair da tela cheia">✕ Sair</button>${svgIcone(c.icone, 12)}<h2 class="tit">${esc(semAcento(c.titulo))}</h2><p class="txt">${esc(c.frente)}</p>`;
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
  const url = location.origin + '/' + c.n, b = deckDe(c.baralho);
  const txt = `Consegue descobrir o que aconteceu? "${c.titulo}": ${c.frente}\n\nFaça perguntas de sim ou não. Abra a carta e veja como jogar: ${url}`;
  const m = document.createElement('div');
  m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Convidar para jogar');
  m.innerHTML = `<div class="caixa convite" style="${estilo(c.baralho)}"><h2>Chame alguém para jogar</h2>
  <div class="mini-carta">${svgIcone(c.icone, 4)}<b>${esc(c.titulo)}</b><p>${esc(c.frente)}</p></div>
  <p class="mini">A pessoa recebe só a frente da carta e um guia rápido de como jogar. A resposta fica com você.</p>
  <button class="btn zap" data-z>Enviar pelo WhatsApp</button>
  <button class="btn sec" data-c>Copiar link</button>
  <button class="btn sec fraco" data-f>Agora não</button></div>`;
  document.body.appendChild(m);
  const fecha = () => { m.remove(); document.removeEventListener('keydown', esc_); }, esc_ = e => { if (e.key === 'Escape') fecha(); };
  document.addEventListener('keydown', esc_);
  m.onclick = e => { if (e.target === m) fecha(); };
  m.querySelector('[data-f]').onclick = fecha;
  m.querySelector('[data-z]').onclick = () => { window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener'); fecha(); };
  m.querySelector('[data-c]').onclick = async e => { try { await navigator.clipboard.writeText(url); e.target.textContent = 'Link copiado ✓'; } catch { prompt('Copie o link:', url); } };
  m.querySelector('[data-z]').focus();
}

// ---- comentários ----
async function carregaComentarios(c) {
  const alvo = document.getElementById('coment'); if (!alvo) return;
  const lista = await nuvem.comentarios(c.id);
  let nome = ''; try { nome = localStorage.getItem('enigmas.nome') || ''; } catch {}
  alvo.innerHTML = `${lista.length ? lista.map(x => `<div class="coment"><b>${esc(x.nome || 'Anônimo')}</b> <span class="mini">${new Date(x.criado).toLocaleDateString('pt-BR')}</span><br>${esc(x.texto)}</div>`).join('') : '<p class="mini">Ninguém comentou ainda. Gostou? Achou fraca? Conta aqui (sem spoiler da explicação, por favor).</p>'}
  <form id="fc"><label for="cn">Seu nome (opcional)</label><input id="cn" maxlength="40" value="${esc(nome)}" autocomplete="nickname">
  <label for="ct">Seu comentário</label><textarea id="ct" maxlength="500" required minlength="3"></textarea>
  <div class="acoes"><button class="btn" type="submit">Comentar</button></div><p id="fm" class="mini" role="status"></p></form>`;
  alvo.querySelector('#fc').onsubmit = async e => {
    e.preventDefault();
    const n = alvo.querySelector('#cn').value, t = alvo.querySelector('#ct').value, m = alvo.querySelector('#fm');
    try { localStorage.setItem('enigmas.nome', n); } catch {}
    try { await nuvem.comentar(c.id, n, t); await carregaComentarios(c); }
    catch (err) { m.className = 'erro'; m.textContent = err.message === 'limite' ? 'Muitos comentários hoje. Volte amanhã.' : 'Não consegui enviar agora.'; }
  };
}

// ---- enviar história ----
function telaEnviar() {
  titulo('Envie sua história');
  $app.innerHTML = `<p class="migalha"><a href="#/">Baralhos</a> › Enviar história</p><h1>Envie sua história</h1>
  <p class="lede">Criou um enigma de pensamento lateral? Mande para a gente. As melhores entram nos baralhos, com o seu nome como autor se você quiser.</p>
  <div class="aviso"><b>O que faz uma boa história:</b><ul><li><b>Estranhamento forte.</b> A frente conta algo que parece impossível ou sem sentido (um homem morto no deserto com um palito na mão; alguém toma uma sopa e se joga no mar).</li><li><b>Distância grande entre a frente e a resposta.</b> Se o primeiro palpite óbvio já acerta, a história é fraca.</li><li><b>Uma única resolução.</b> Quem fizer perguntas de sim ou não deve chegar a uma só explicação. Se der para imaginar várias respostas igualmente boas, reescreva.</li></ul></div>
  <div class="aviso">A história tem de ser <b>original</b> (sua, não copiada de outro jogo, livro ou site). A frente conta a situação estranha; o verso explica o que aconteceu. Ao enviar, você autoriza o uso no Pico Enigmas.</div>
  <form id="fe">
  <label for="eb">Para qual baralho?</label><select id="eb">${BARALHOS.map(b => `<option value="${b.id}">${esc(b.nome)}: ${esc(b.publico)}</option>`).join('')}</select>
  <label for="et">Título (3 a 80 letras)</label><input id="et" required minlength="3" maxlength="80">
  <label for="ef">Frente: a situação (até 600 letras)</label><textarea id="ef" required minlength="20" maxlength="600"></textarea>
  <label for="ev">Verso: a explicação completa (até 1500 letras)</label><textarea id="ev" required minlength="20" maxlength="1500"></textarea>
  <label for="ea">Seu nome para o crédito (opcional)</label><input id="ea" maxlength="60" autocomplete="nickname">
  <label for="ec">Contato, caso a gente queira falar com você (opcional)</label><input id="ec" maxlength="120" autocomplete="email">
  <div style="position:absolute;left:-9999px" aria-hidden="true"><input id="ex" tabindex="-1" autocomplete="off"></div>
  <div class="acoes"><button class="btn" type="submit">Enviar história</button></div><p id="em" role="status"></p></form>`;
  const f = $app.querySelector('#fe'), m = $app.querySelector('#em'), g = i => f.querySelector('#' + i).value;
  f.onsubmit = async e => {
    e.preventDefault(); if (g('ex')) return;
    m.className = 'mini'; m.textContent = 'Enviando...';
    try {
      await nuvem.enviarHistoria({ baralho: g('eb'), titulo: g('et'), frente: g('ef'), verso: g('ev'), autor: g('ea'), contato: g('ec') });
      f.reset(); m.className = 'ok'; m.textContent = 'Recebemos! Obrigado. Vamos ler com carinho.';
    } catch (err) { m.className = 'erro'; m.textContent = err.message === 'limite' ? 'Você já enviou 3 histórias hoje. Volte amanhã!' : 'Não consegui enviar agora. Tente de novo.'; }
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
