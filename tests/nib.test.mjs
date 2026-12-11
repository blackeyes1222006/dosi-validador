import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarNib, controloNib } from '../site/nib.js';
import { validarIban } from '../site/iban.js';

test('o dígito de controlo de um NIB conhecido está correto', () => {
  assert.equal(controloNib('0002012312345678901'), '54');
});

test('os NIB gerados têm 21 dígitos e formam um IBAN válido', () => {
  for (let i = 0; i < 200; i++) {
    const nib = gerarNib();
    assert.match(nib, /^\d{21}$/);
    assert.equal(validarIban('PT50' + nib).valido, true);
  }
});

test('o gerador funciona nos limites do valor aleatório', () => {
  assert.match(gerarNib(() => 0), /^0{19}\d{2}$/);
  assert.match(gerarNib(() => 0.999999), /^9{19}\d{2}$/);
});