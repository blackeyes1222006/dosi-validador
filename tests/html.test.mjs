import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('o HTML contém os elementos usados pela aplicação', async () => {
  const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
  const ids = ['form-nif', 'nif', 'gerar-nif', 'resultado-nif', 'form-iban', 'iban', 'resultado-iban', 'gerar-iban', 'historico', 'vazio', 'limpar', 'versao'];
  for (const id of ids) assert.ok(html.includes('id="' + id + '"'), 'Elemento em falta: ' + id);
  assert.ok(html.includes('lang="pt-PT"'));
});
