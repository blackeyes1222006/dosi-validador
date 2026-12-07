// Histórico das últimas validações: o mais recente primeiro, com limite máximo.
export const MAXIMO = 10;

export function adicionarAoHistorico(lista, entrada, maximo = MAXIMO) {
  if (!entrada || String(entrada.valor ?? '').trim() === '') return [...lista];
  return [entrada, ...lista].slice(0, maximo);
}

export function limparHistorico() {
  return [];
}
