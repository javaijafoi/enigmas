// Confere se cada língua traduziu todas as histórias, baralhos e textos do jogo.
import assert from 'node:assert/strict';
import { HISTORIAS } from '../fonte/historias.mjs';
import { LINGUAS } from '../fonte/i18n/index.mjs';

const pt = LINGUAS[0];
assert.equal(pt.codigo, 'pt', 'português precisa ser a primeira língua');
const codigos = new Set();
for (const L of LINGUAS) {
  assert.ok(!codigos.has(L.codigo), 'língua repetida: ' + L.codigo); codigos.add(L.codigo);
  for (const k of Object.keys(pt.ui)) assert.ok(k in L.ui, `${L.codigo}: falta ui.${k}`);
  for (const k of Object.keys(pt.site)) assert.ok(k in L.site, `${L.codigo}: falta site.${k}`);
  // As funções da ui vão para o navegador pelo texto (toString): não podem usar nada de fora.
  for (const [k, v] of Object.entries(L.ui)) if (typeof v === 'function') new Function('return ' + v.toString());
  if (L.codigo === 'pt') continue;
  for (const b of ['breu', 'misterio', 'fantastico', 'brinca']) assert.ok(L.baralhos?.[b]?.nome, `${L.codigo}: falta baralho ${b}`);
  for (const h of HISTORIAS) {
    const t = L.historias[h.id];
    assert.ok(t, `${L.codigo}: falta a história ${h.id}`);
    assert.equal(t.length, 4, `${L.codigo}/${h.id}: [titulo, frente, verso, dicas]`);
    assert.ok(t[0] && t[1] && t[2], `${L.codigo}/${h.id}: texto vazio`);
    assert.equal(t[3].length, (h.dicas || []).length, `${L.codigo}/${h.id}: número de dicas`);
  }
  assert.equal(Object.keys(L.historias).length, HISTORIAS.length, `${L.codigo}: histórias a mais`);
}
console.log(`ok ${LINGUAS.length} línguas`);
