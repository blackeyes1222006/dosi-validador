import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let falhou = false;
for (const ficheiro of readdirSync('site').filter((f) => f.endsWith('.js'))) {
  const r = spawnSync(process.execPath, ['--check', 'site/' + ficheiro], { stdio: 'inherit' });
  if (r.status !== 0) falhou = true;
  else console.log('Sintaxe válida: site/' + ficheiro);
}
process.exit(falhou ? 1 : 0);
