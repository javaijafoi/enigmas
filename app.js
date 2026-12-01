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
    return `<a class="deck" style="${estilo(b.id)}" href="#/b/${b.id}">${svgIcone(b.icone || 'olho', 6)}
      <h3>${esc(semAcento(b.nome))}</h3><p class="pub">${esc(b.publico)}</p><p>${esc(b.descricao)}</p>
      <span class="num">${n} enigmas${vistos ? ` · ${vistos} jogados` : ''}</span></a>`;
  }).join('');
  $app.innerHTML = `<h1>Pico Enigmas</h1>
  <p class="lede">Quebra-cabeças de pensamento lateral para jogar com amigos: a frente da carta conta uma situação estranha, o verso guarda a explicação. Quem conduz o jogo responde só <b>sim</b> ou <b>não</b>, e a mesa tenta descobrir o que aconteceu.</p>
  <div class="decks">${dec}
    <a class="deck" style="--d:var(--branco);--df:var(--lavanda)" href="#/b/todos">${svgIcone('lupa', 6)}<h3>BARALHO MISTO</h3><p class="pub">Todos os públicos</p><p>Sorteia entre os quatro baralhos de uma vez.</p><span class="num">${CARTAS.length} enigmas</span></a>
  </div>
  <form id="fn" class="acoes" style="align-items:flex-end"><div><label for="nn" style="margin-top:0">Tem o número de uma carta?</label><input id="nn" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="3333" style="max-width:160px"></div><button class="btn" type="submit">Abrir carta</button><p id="nm" class="erro" role="status"></p></form>
  <div class="aviso"><b>Tem uma história boa?</b> Escreva a sua e <a href="#/enviar">envie para o baralho</a>.</div>`;
  $app.querySelector('#fn').onsubmit = e => { e.preventDefault(); const n = $app.querySelector('#nn').value.trim(); if (porId[n] && /^\d{4}$/.test(n)) location.hash = '#/carta/' + porId[n].id; else $app.querySelector('#nm').textContent = 'Não achei essa carta.'; };
}

function telaBaralho(id) {
  const b = id === 'todos' ? { id: 'todos', nome: 'Misto', publico: 'Todos os públicos', descricao: 'Os quatro baralhos juntos.' } : deckDe(id);
  if (!b) return location.hash = '#/';
  sala.despachar({ t: 'baralho', id });
  titulo('Baralho ' + b.nome);
  const todas = CARTAS.filter(c => id === 'todos' || c.baralho === id);
  const lista = todas.filter(c => !sala.estado.dif || c.dif === sala.estado.dif);
  const rest = sala.restantes.length;
  $app.innerHTML = `<div style="${estilo(id)}">
  <p class="migalha"><a href="#/">Baralhos</a> › ${esc(b.nome)}</p>
  <h1>${esc(b.nome)}: ${esc(b.publico)}</h1><p class="lede">${esc(b.descricao)}</p>
  <div class="filtros" role="group" aria-label="Dificuldade">${[[0, 'Todas'], [1, 'Fácil'], [2, 'Médio'], [3, 'Difícil']].map(([v, t]) => `<button class="btn sec" aria-pressed="${sala.estado.dif === v}" data-dif="${v}">${t}</button>`).join('')}</div>
  <div class="acoes"><button class="btn" data-acao="sortear" ${rest ? '' : 'disabled'}>🎲 Sortear uma carta (${rest} restantes)</button>
  ${rest < lista.length || sala.estado.vistos.some(i => porId[i] && (id === 'todos' || porId[i].baralho === id)) ? '<button class="btn sec" data-acao="reiniciar">Embaralhar de novo</button>' : ''}</div>
  ${rest ? '' : '<p class="aviso">Você já jogou todas as cartas deste filtro. Embaralhe de novo ou escolha outra dificuldade.</p>'}
  <h2>Escolher uma carta</h2>
  <ul class="lista">${lista.map(c => `<li style="${estilo(c.baralho)}">${svgIcone(c.icone, 3)}<a href="#/carta/${c.id}">${esc(c.titulo)}</a>${pips(c.dif)}<span class="nota">${esc(nota(resumo[c.id]))}</span>${sala.estado.vistos.includes(c.id) ? '<span class="visto">jogada</span>' : ''}</li>`).join('')}</ul></div>`;
  $app.querySelectorAll('[data-dif]').forEach(el => el.onclick = () => { sala.despachar({ t: 'dif', v: +el.dataset.dif }); telaBaralho(id); });
  const s = $app.querySelector('[data-acao=sortear]'); if (s) s.onclick = () => { const e = sala.despachar({ t: 'sortear' }); if (e.carta) location.hash = '#/carta/' + e.carta; else telaBaralho(id); };
  const r = $app.querySelector('[data-acao=reiniciar]'); if (r) r.onclick = () => { sala.despachar({ t: 'reiniciar' }); telaBaralho(id); };
}

let versoAberto = false;
async function telaCarta(id) {
  const c = porId[id];
  if (c) id = c.id;
  if (!c) return location.hash = '#/';
  sala.despachar({ t: 'escolher', id });
  versoAberto = false;
  titulo(c.titulo);
  const r = resumo[id];
  $app.innerHTML = `<div style="${estilo(c.baralho)}">
  <p class="migalha"><a href="#/">Baralhos</a> › <a href="#/b/${c.baralho}">${esc(deckDe(c.baralho).nome)}</a> › ${esc(c.titulo)}</p>
  <div class="mesa"><div>
    <article class="carta" aria-label="Frente da carta">${svgIcone(c.icone, 8)}<h1 class="tit" style="font-size:16px;margin-top:0">${esc(semAcento(c.titulo))}</h1>
      <p class="txt">${esc(c.frente)}</p><div class="rod"><span>${esc(deckDe(c.baralho).nome)} · Nº ${c.n}</span>${pips(c.dif)}</div></article>
    <div id="verso"></div>
  </div>
  <div class="painel">
    <h2>Mesa</h2>
    <p class="mini">Quem conduz o jogo lê a frente em voz alta (ou mostra a tela) e responde às perguntas com <b>sim</b>, <b>não</b> ou <b>não importa</b>. Só ele lê a explicação.</p>
    <div class="acoes">
      <button class="btn" data-acao="tela">📺 Mostrar a frente (tela cheia)</button>
      <button class="btn sec" data-acao="verso">🔒 Ver a explicação (só o mestre)</button>
      <button class="btn sec" data-acao="proxima">🎲 Sortear outra</button>
      <button class="btn sec" data-acao="compartilhar">Compartilhar enigma</button>
    </div>
    <div id="aval"></div>
  </div></div>
  <h2>Comentários</h2><div id="coment"></div></div>`;
  $app.querySelector('[data-acao=tela]').onclick = () => abrirTela(c);
  $app.querySelector('[data-acao=verso]').onclick = e => alternarVerso(c, e.currentTarget);
  $app.querySelector('[data-acao=proxima]').onclick = () => { const e = sala.despachar({ t: 'sortear' }); if (e.carta) location.hash = '#/carta/' + e.carta; else location.hash = '#/b/' + sala.estado.baralho; };
  $app.querySelector('[data-acao=compartilhar]').onclick = () => compartilhar(c);
  desenhaAval(c); carregaComentarios(c);
}

async function alternarVerso(c, btn) {
  const alvo = document.getElementById('verso');
  if (versoAberto) { versoAberto = false; alvo.innerHTML = ''; btn.textContent = '🔒 Ver a explicação (só o mestre)'; return; }
  btn.disabled = true;
  try {
    const v = await Versos.obter(c.id);
    versoAberto = true;
    alvo.innerHTML = `<article class="carta verso" style="margin-top:24px" aria-label="Verso da carta">${svgIcone(c.icone, 4)}<h2 class="tit" style="margin-top:0">A EXPLICACAO</h2>
      <p class="txt">${esc(v.verso)}</p>
      ${v.dicas.length ? `<p class="mini" style="margin-top:24px;color:var(--lavanda)"><b>Para o mestre:</b> perguntas que ajudam a mesa</p>${v.dicas.map(d => `<div class="dica" style="color:var(--papel)">${esc(d)}</div>`).join('')}` : ''}</article>`;
    btn.textContent = '🙈 Esconder a explicação';
  } catch { alvo.innerHTML = '<p class="aviso erro">Não consegui carregar a explicação. Verifique a conexão.</p>'; }
  btn.disabled = false;
}

// ---- tela cheia só com a frente (o verso nem existe no DOM aqui) ----
let wake = null;
async function abrirTela(c) {
  const verso = document.getElementById('verso'); if (verso) { verso.innerHTML = ''; versoAberto = false; }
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

async function compartilhar(c) {
  const url = location.origin + '/' + c.n;
  try { if (navigator.share) return await navigator.share({ title: c.titulo + ' · Pico Enigmas', text: 'Consegue descobrir o que aconteceu?', url }); } catch { return; }
  try { await navigator.clipboard.writeText(url); alert('Link copiado!'); } catch { prompt('Copie o link:', url); }
}

// ---- notas e comentários ----
function desenhaAval(c) {
  const alvo = document.getElementById('aval'); if (!alvo) return;
  const mine = minhas[c.id] || 0, r = resumo[c.id];
  alvo.innerHTML = `<h2>Que nota você dá?</h2>
  <div class="estrelas" role="radiogroup" aria-label="Sua nota">${[1, 2, 3, 4, 5].map(n => `<button class="est${n <= mine ? ' on' : ''}" role="radio" aria-checked="${n === mine}" aria-label="${n} de 5" data-n="${n}">${svgIcone('estrela', 4)}</button>`).join('')}</div>
  <p class="mini">${r && r.qtd ? `Média ${r.media.toFixed(1).replace('.', ',')} em ${r.qtd} ${r.qtd === 1 ? 'voto' : 'votos'}.` : 'Ainda sem votos: seja o primeiro.'} ${mine ? 'Seu voto foi salvo.' : ''}</p>`;
  alvo.querySelectorAll('.est').forEach(b => b.onclick = async () => {
    const n = +b.dataset.n; minhas[c.id] = n; desenhaAval(c);
    try { await nuvem.avaliar(c.id, n); resumo = await nuvem.resumo(true); desenhaAval(c); } catch { alvo.insertAdjacentHTML('beforeend', '<p class="erro">Não consegui salvar o voto agora.</p>'); }
  });
}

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
  if (h[0] === 'b' && h[1]) telaBaralho(h[1]);
  else if (h[0] === 'carta' && h[1]) telaCarta(h[1]);
  else if (h[0] === 'enviar') telaEnviar();
  else telaHome();
}
addEventListener('hashchange', rota);
rota();
Promise.all([nuvem.resumo(), nuvem.minhasNotas()]).then(([r, m]) => { resumo = r; minhas = m; if (/^#\/(b|carta)\//.test(location.hash)) { const al = document.getElementById('aval'); if (al && porId[location.hash.split('/')[2]]) desenhaAval(porId[location.hash.split('/')[2]]); } });
