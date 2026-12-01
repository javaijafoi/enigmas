import assert from 'node:assert/strict';
import { BARALHOS, HISTORIAS } from '../fonte/historias.mjs';
import { ICONES } from '../icones.js';
import { reduz, restantes, ESTADO_INICIAL } from '../sala.js';

const ids = new Set();
for (const h of HISTORIAS) {
  assert.ok(/^[a-z0-9-]{2,60}$/.test(h.id), 'id: ' + h.id);
  assert.ok(!ids.has(h.id), 'id repetido: ' + h.id); ids.add(h.id);
  assert.ok(BARALHOS.some(b => b.id === h.baralho), 'baralho: ' + h.id);
  assert.ok(ICONES[h.icone], 'icone: ' + h.id);
  assert.ok([1, 2, 3].includes(h.dif));
  assert.ok(h.frente.length >= 40 && h.frente.length <= 600, 'frente: ' + h.id);
  assert.ok(h.verso.length >= 20 && h.verso.length <= 1500, 'verso: ' + h.id);
  assert.ok(['classica', 'adaptada', 'original', 'comunidade'].includes(h.origem || 'original'), 'origem: ' + h.id);
  assert.equal(h.dicas.length, 2, 'dicas: ' + h.id);
}
for (const [k, g] of Object.entries(ICONES)) assert.ok(g.length === 10 && g.every(r => r.length === 10), 'icone ' + k);
for (const b of BARALHOS) assert.ok(HISTORIAS.filter(h => h.baralho === b.id).length >= 8, 'baralho pequeno ' + b.id);

// sala: sortear não repete até esgotar
const ctx = { cartas: HISTORIAS, aleatorio: () => 0 };
let e = { ...ESTADO_INICIAL(), baralho: 'brinca' };
const n = HISTORIAS.filter(h => h.baralho === 'brinca').length, vistos = new Set();
for (let i = 0; i < n; i++) { e = reduz(e, { t: 'sortear' }, ctx); assert.ok(!vistos.has(e.carta)); vistos.add(e.carta); }
e = reduz(e, { t: 'sortear' }, ctx); assert.equal(e.carta, null);
assert.equal(restantes(e, HISTORIAS).length, 0);
e = reduz(e, { t: 'reiniciar' }, ctx); assert.equal(restantes(e, HISTORIAS).length, n);
console.log('ok', HISTORIAS.length, 'histórias');
