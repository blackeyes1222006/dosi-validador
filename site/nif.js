// NIF: 9 dígitos, prefixo permitido e dígito de controlo (módulo 11).
const PREFIXOS = ['1', '2', '3', '45', '5', '6', '70', '71', '72', '74', '75', '77', '78', '79', '8', '90', '91', '98', '99'];

export function normalizarNif(valor = '') {
  return String(valor).replace(/[\s.-]/g, '');
}

export function digitoControlo(base8) {
  const soma = [...base8].reduce((total, d, i) => total + Number(d) * (9 - i), 0);
  const resto = 11 - (soma % 11);
  return resto >= 10 ? 0 : resto;
}

export function validarNif(valor) {
  const nif = normalizarNif(valor);
  if (nif === '') return { valido: false, motivo: 'Indique um NIF.' };
  if (!/^\d+$/.test(nif)) return { valido: false, motivo: 'O NIF só pode conter dígitos.' };
  if (nif.length !== 9) return { valido: false, motivo: 'O NIF tem de ter 9 dígitos.' };
  if (!PREFIXOS.some((p) => nif.startsWith(p))) return { valido: false, motivo: 'O NIF começa por um prefixo inexistente.' };
  if (digitoControlo(nif.slice(0, 8)) !== Number(nif[8])) return { valido: false, motivo: 'O dígito de controlo está incorreto.' };
  return { valido: true, motivo: 'NIF válido.' };
}

// Gera um NIF fictício com dígito de controlo correto. "aleatorio" permite testes previsíveis.
export function gerarNif(aleatorio = Math.random) {
  const iniciais = ['1', '2', '3', '5', '6', '8'];
  let base = iniciais[Math.floor(aleatorio() * iniciais.length)];
  while (base.length < 8) base += Math.floor(aleatorio() * 10);
  return base + digitoControlo(base);
}
