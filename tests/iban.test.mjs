import test from 'node:test';
import assert from 'node:assert/strict';
import { validarIban, formatarIban, normalizarIban, gerarIban } from '../site/iban.js';

const VALIDO = 'PT50000201231234567890154';

test('IBAN válido, com espaços e minúsculas', () => {
  assert.equal(validarIban(VALIDO).valido, true);
  assert.equal(validarIban('pt50 0002 0123 1234 5678 9015 4').valido, true);
});

test('IBAN com dígito alterado é inválido', () => {
  const r = validarIban('PT50000201231234567890155');
  assert.equal(r.valido, false);
  assert.match(r.motivo, /controlo/);
});

test('IBAN nos limites de comprimento, país e conteúdo', () => {
  assert.equal(validarIban('').valido, false);
  assert.equal(validarIban(VALIDO.slice(0, 24)).valido, false);
  assert.equal(validarIban(VALIDO + '0').valido, false);
  assert.equal(validarIban('ES' + VALIDO.slice(2)).valido, false);
  assert.equal(validarIban('PT5000020123123456789015A').valido, false);
});

test('a formatação agrupa em blocos de 4 e normaliza', () => {
  assert.equal(formatarIban(VALIDO), 'PT50 0002 0123 1234 5678 9015 4');
  assert.equal(normalizarIban(' pt50 0002 '), 'PT500002');
});

test('o gerador produz IBAN válidos', () => {
  for (const aleatorio of [() => 0, () => 0.999999, Math.random]) {
    const iban = gerarIban(aleatorio);
    assert.equal(validarIban(iban).valido, true);
    assert.ok(iban.startsWith('PT509999'));
  }
});
