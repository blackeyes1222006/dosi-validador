import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8'
};

createServer(async (pedido, resposta) => {
  const caminho = new URL(pedido.url, 'http://localhost').pathname;
  if (caminho === '/versao.json') {
    resposta.writeHead(200, { 'Content-Type': 'application/json' });
    resposta.end(JSON.stringify({ commit: 'local' }));
    return;
  }
  const nome = caminho === '/' ? '/index.html' : caminho;
  const tipo = tipos[extname(nome)];
  if (!tipo || !/^\/[\w.-]+$/.test(nome) || nome.includes('..')) {
    resposta.writeHead(404).end('Página inexistente');
    return;
  }
  try {
    const dados = await readFile('site' + nome);
    resposta.writeHead(200, { 'Content-Type': tipo });
    resposta.end(dados);
  } catch {
    resposta.writeHead(404).end('Página inexistente');
  }
}).listen(8089, '127.0.0.1', () => {
  console.log('Abra http://127.0.0.1:8089. Termine com Ctrl+C.');
});
