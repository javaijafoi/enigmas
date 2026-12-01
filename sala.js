// Estado da mesa (sala). Tudo aqui é serializável e as ações são puras, para que no futuro
// uma sala multijogador só troque o ADAPTADOR (de LocalAdaptador para um RemotoAdaptador
// via Supabase Realtime) sem mexer na interface.
//
// Regra de privacidade das salas futuras: o estado compartilhado leva só ids e a vez
// (`vez`). O verso NUNCA entra no estado: quem está na vez o pede ao servidor
// (`Versos.obter`, em app.js), por isso não pode vazar para os outros jogadores.

export const ESTADO_INICIAL = () => ({
  v: 1,
  baralho: 'todos',      // id do baralho ou 'todos'
  dif: 0,                // 0 = qualquer dificuldade
  origem: '',            // '' = todas; 'classica' | 'adaptada' | 'original' | 'comunidade'
  genero: '',            // '' = todos; 'ficcao' | 'fantasia' | 'sobrenatural'
  vistos: [],            // ids já sorteados/escolhidos neste aparelho
  carta: null,           // id da carta na mesa
  jogadores: [{ id: 'eu', nome: 'Você' }],
  vez: 'eu',             // quem pode ver o verso
});

export function restantes(estado, cartas) {
  return cartas.filter(c =>
    (estado.baralho === 'todos' || c.baralho === estado.baralho) &&
    (!estado.dif || c.dif === estado.dif) &&
    (!estado.origem || c.origem === estado.origem) &&
    (!estado.genero || c.genero === estado.genero) &&
    !estado.vistos.includes(c.id));
}

// reduz(estado, acao, ctx) -> novo estado. ctx = { cartas, aleatorio }
export function reduz(estado, acao, ctx) {
  const rand = ctx.aleatorio || Math.random;
  switch (acao.t) {
    case 'baralho': return { ...estado, baralho: acao.id, carta: null };
    case 'dif': return { ...estado, dif: acao.v, carta: null };
    case 'genero': return { ...estado, genero: acao.v, carta: null };
    case 'origem': return { ...estado, origem: acao.v, carta: null };
    case 'sortear': {
      const r = restantes(estado, ctx.cartas);
      if (!r.length) return { ...estado, carta: null };
      const c = r[Math.floor(rand() * r.length)];
      return { ...estado, carta: c.id, vistos: [...estado.vistos, c.id] };
    }
    case 'escolher':
      return { ...estado, carta: acao.id, vistos: estado.vistos.includes(acao.id) ? estado.vistos : [...estado.vistos, acao.id] };
    case 'fechar': return { ...estado, carta: null };
    case 'reiniciar': {
      const ids = new Set(ctx.cartas.filter(c => estado.baralho === 'todos' || c.baralho === estado.baralho).map(c => c.id));
      return { ...estado, vistos: estado.vistos.filter(i => !ids.has(i)), carta: null };
    }
    case 'vez': return { ...estado, vez: acao.id };
    default: return estado;
  }
}

// Adaptador local: guarda no navegador. Um adaptador remoto implementa a mesma interface:
// carregar() -> estado | null, salvar(estado), assinar(fn) -> cancelar().
export class LocalAdaptador {
  constructor(chave = 'enigmas.mesa') { this.chave = chave; this.ouvintes = new Set(); }
  carregar() { try { const j = JSON.parse(localStorage.getItem(this.chave)); return j && j.v === 1 ? j : null; } catch { return null; } }
  salvar(e) { try { localStorage.setItem(this.chave, JSON.stringify(e)); } catch {} this.ouvintes.forEach(f => f(e)); }
  assinar(f) { this.ouvintes.add(f); return () => this.ouvintes.delete(f); }
}

export class Sala {
  constructor(cartas, adaptador = new LocalAdaptador()) {
    this.cartas = cartas;
    this.adaptador = adaptador;
    this.estado = { ...ESTADO_INICIAL(), ...(adaptador.carregar() || {}) };
  }
  despachar(acao) {
    this.estado = reduz(this.estado, acao, { cartas: this.cartas });
    this.adaptador.salvar(this.estado);
    return this.estado;
  }
  get restantes() { return restantes(this.estado, this.cartas); }
}
