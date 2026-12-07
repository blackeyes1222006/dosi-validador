import test from 'node:test';
import assert from 'node:assert/strict';
import { validarNif, gerarNif, digitoControlo } from '../site/nif.js';

test('NIF válido (com espaços e hífenes tolerados)', () => {
  assert.equal(validarNif('123456789').valido, true);
  assert.equal(validarNif(' 123-456 789 ').valido, true);
});

test('NIF com dígito de controlo errado é inválido', () => {
  const r = validarNif('123456788');
  assert.equal(r.valido, false);
  assert.match(r.motivo, /controlo/);
});

test('NIF nos limites de comprimento e conteúdo', () => {
  assert.equal(validarNif('').valido, false);
  assert.equal(validarNif('12345678').valido, false);
  assert.equal(validarNif('1234567890').valido, false);
  assert.equal(validarNif('12345678A').valido, false);
  assert.equal(validarNif('423456789').valido, false);
});

test('o gerador produz NIF válidos e o dígito 0 é respeitado', () => {
  for (let i = 0; i < 200; i++) assert.equal(validarNif(gerarNif()).valido, true);
  assert.equal(digitoControlo('12345678'), 9);
  assert.equal(digitoControlo('10000001'), 0);
});
