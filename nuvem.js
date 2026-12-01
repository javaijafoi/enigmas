// Notas, comentários e envio de histórias (Supabase radargeeksp, schema `enigmas`, só por funções RPC).
const BASE = 'https://xhncsuemwfybihpxzvfj.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_MJ29j25WCA42QkQedXvJew_2yrxz-2I';

export function clienteId() {
  try {
    let c = localStorage.getItem('enigmas.cliente');
    if (!c || c.length < 16) {
      c = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem('enigmas.cliente', c);
    }
    return c;
  } catch { return window.__cli || (window.__cli = Math.random().toString(16).slice(2).padEnd(24, '0')); }
}

async function rpc(nome, args) {
  const r = await fetch(BASE + nome, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(args || {}),
  });
  if (!r.ok) {
    let m = ''; try { m = (await r.json()).message || ''; } catch {}
    throw new Error(/limite/.test(m) ? 'limite' : 'falha');
  }
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

let resumoCache = null;
export async function resumo(forcar) {
  if (resumoCache && !forcar) return resumoCache;
  try {
    const l = await rpc('enigmas_resumo');
    const m = {}; (l || []).forEach(x => { m[x.carta] = { media: x.media == null ? null : Number(x.media), qtd: x.qtd, comentarios: x.comentarios }; });
    return (resumoCache = m);
  } catch { return resumoCache = {}; }
}
export async function minhasNotas() {
  try { const l = await rpc('enigmas_minhas', { p_cliente: clienteId() }); const m = {}; (l || []).forEach(x => { m[x.carta] = x.nota; }); return m; } catch { return {}; }
}
export const avaliar = (carta, nota) => rpc('enigmas_avaliar', { p_carta: carta, p_cliente: clienteId(), p_nota: nota }).then(() => { resumoCache = null; });
export const comentarios = carta => rpc('enigmas_comentarios', { p_carta: carta }).catch(() => []);
export const comentar = (carta, nome, texto) => rpc('enigmas_comentar', { p_carta: carta, p_cliente: clienteId(), p_nome: nome, p_texto: texto });
export const enviarHistoria = h => rpc('enigmas_enviar', { p_baralho: h.baralho, p_titulo: h.titulo, p_frente: h.frente, p_verso: h.verso, p_autor: h.autor, p_contato: h.contato, p_cliente: clienteId() });
