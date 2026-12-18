// Único punto de E/S: lee ficheros, argumentos y escribe en consola. Sin lógica propia.
import { readFileSync } from 'node:fs';
import { ejecutarImportar } from './importador/comando.js';

const [comando, ...resto] = process.argv.slice(2);

if (comando === 'importar') {
  const salida = ejecutarImportar(resto, (ruta) => readFileSync(ruta, 'utf8'));
  process.stdout.write(salida.stdout);
  process.stderr.write(salida.stderr);
  process.exitCode = salida.codigo;
} else {
  process.stderr.write('Uso: primitiva-ai-lab importar <ruta>\n');
  process.exitCode = 1;
}
