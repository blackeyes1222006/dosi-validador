import test from 'node:test';
import assert from 'node:assert/strict';
import { adicionarAoHistorico, limparHistorico, MAXIMO } from '../site/historico.js';

const entrada = (n) => ({ tipo: 'NIF', valor: String(n), valido: true });

test('adicionar coloca o mais recente primeiro sem alterar a lista original', () => {
  const original = [entrada(1)];
  const nova = adicionarAoHistorico(original, entrada(2));
  assert.deepEqual(nova.map((e) => e.valor), ['2', '1']);
  assert.equal(original.length, 1);
});

test('entradas vazias são ignoradas', () => {
  assert.equal(adicionarAoHistorico([entrada(1)], { tipo: 'NIF', valor: '  ', valido: false }).length, 1);
  assert.equal(adicionarAoHistorico([], null).length, 0);
});

test('o limite máximo remove a entrada mais antiga', () => {
  let lista = [];
  for (let i = 1; i <= MAXIMO + 1; i++) lista = adicionarAoHistorico(lista, entrada(i));
  assert.equal(lista.length, MAXIMO);
  assert.equal(lista.at(-1).valor, '2');
  assert.equal(limparHistorico().length, 0);
});
