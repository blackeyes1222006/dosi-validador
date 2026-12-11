import { validarNif, gerarNif } from './nif.js';
import { validarIban, formatarIban, gerarIban } from './iban.js';
import { validarNib, gerarNib } from './nib.js';
import { adicionarAoHistorico, limparHistorico } from './historico.js';

const $ = (seletor) => document.querySelector(seletor);
let historico = [];
try { historico = JSON.parse(localStorage.getItem('historico') || '[]'); } catch { historico = []; }

function guardar() {
  try { localStorage.setItem('historico', JSON.stringify(historico)); } catch { /* sem armazenamento */ }
}

function mostrarResultado(elemento, resultado) {
  elemento.textContent = resultado.motivo;
  elemento.className = resultado.valido ? 'ok' : 'erro';
}

function desenharHistorico() {
  const lista = $('#historico');
  lista.replaceChildren();
  for (const e of historico) {
    const item = document.createElement('li');
    item.className = e.valido ? 'ok' : 'erro';
    item.textContent = e.tipo + ' ' + e.valor + (e.valido ? ' · válido' : ' · inválido');
    lista.append(item);
  }
  $('#vazio').hidden = historico.length > 0;
}

function registar(tipo, valor, resultado) {
  historico = adicionarAoHistorico(historico, { tipo, valor, valido: resultado.valido });
  guardar();
  desenharHistorico();
}

$('#form-nif').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const resultado = validarNif($('#nif').value);
  mostrarResultado($('#resultado-nif'), resultado);
  registar('NIF', $('#nif').value.trim(), resultado);
});

$('#gerar-nif').addEventListener('click', () => {
  $('#nif').value = gerarNif();
  mostrarResultado($('#resultado-nif'), { valido: true, motivo: 'NIF fictício gerado. Valide-o ao lado.' });
});

$('#gerar-iban').addEventListener('click', () => {
  $('#iban').value = gerarIban();
  mostrarResultado($('#resultado-iban'), { valido: true, motivo: 'IBAN fictício gerado. Valide-o ao lado.' });
});

$('#form-iban').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const resultado = validarIban($('#iban').value);
  mostrarResultado($('#resultado-iban'), resultado);
  if (resultado.valido) $('#iban').value = formatarIban($('#iban').value);
  registar('IBAN', $('#iban').value.trim(), resultado);
});

$('#gerar-nib').addEventListener('click', () => {
  $('#nib').value = gerarNib();
  mostrarResultado($('#resultado-nib'), { valido: true, motivo: 'NIB fictício gerado.' });
});

$('#limpar').addEventListener('click', () => {
  historico = limparHistorico();
  guardar();
  desenharHistorico();
});

desenharHistorico();

fetch('./versao.json', { cache: 'no-store' })
  .then((r) => { if (!r.ok) throw new Error('Versão indisponível'); return r.json(); })
  .then((v) => { $('#versao').textContent = 'Versão ' + v.commit.slice(0, 12); })
  .catch(() => { $('#versao').textContent = 'Versão de desenvolvimento'; });

$('#form-nib').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const resultado = validarNib($('#nib').value);
  mostrarResultado($('#resultado-nib'), resultado);
  registar('NIB', $('#nib').value.trim(), resultado);
});