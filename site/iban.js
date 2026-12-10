// IBAN: PT + 23 dígitos (25 caracteres) e verificação módulo 97.
export function normalizarIban(valor = '') {
  return String(valor).replace(/\s+/g, '').toUpperCase();
}

export function formatarIban(valor) {
  return normalizarIban(valor).replace(/(.{4})/g, '$1 ').trim();
}

function resto97(iban) {
  const rodado = iban.slice(4) + iban.slice(0, 4);
  let resto = 0;
  for (const caracter of rodado) resto = Number(String(resto) + parseInt(caracter, 36)) % 97;
  return resto;
}

export function validarIban(valor) {
  const iban = normalizarIban(valor);
  if (iban === '') return { valido: false, motivo: 'Indique um IBAN.' };
  if (!iban.startsWith('PT')) return { valido: false, motivo: 'Só são aceites IBAN portugueses (PT).' };
  if (iban.length !== 25) return { valido: false, motivo: 'O IBAN português tem 25 caracteres.' };
  if (!/^PT\d{23}$/.test(iban)) return { valido: false, motivo: 'Depois de PT só são aceites dígitos.' };
  if (resto97(iban) !== 1) return { valido: false, motivo: 'Os dígitos de controlo estão incorretos.' };
  return { valido: true, motivo: 'IBAN válido.' };
}

// Gera um IBAN fictício (banco 9999)
export function gerarIban(aleatorio = Math.random) {
  let base = '9999';
  while (base.length < 19) base += Math.floor(aleatorio() * 10);
  const controloNib = String(98n - (BigInt(base + '00') % 97n)).padStart(2, '0');
  return 'PT50' + base + controloNib;
}
