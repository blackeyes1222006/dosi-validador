// NIB: 21 dígitos, os 2 últimos são de controlo (módulo 97).
export function normalizarNib(valor = '') {
  return String(valor).replace(/[\s.-]/g, '');
}

export function controloNib(base19) {
  let resto = 0;
  for (const d of base19 + '00') resto = (resto * 10 + Number(d)) % 97;
  return String(98 - resto).padStart(2, '0');
}

// Gera um NIB fictício com dígitos de controlo corretos.
export function gerarNib(aleatorio = Math.random) {
  let base = '';
  while (base.length < 19) base += Math.floor(aleatorio() * 10);
  return base + controloNib(base);
}